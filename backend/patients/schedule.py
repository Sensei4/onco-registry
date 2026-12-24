from datetime import datetime, timedelta, date
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Appointment, ScheduleBlock

WORK_START = 9
WORK_END = 18
LUNCH_START = 13
LUNCH_END = 14
SLOT_MINUTES = 30


def _generate_slots(day: date):
    slots = []
    t = datetime.combine(day, datetime.min.time()).replace(hour=WORK_START, minute=0)
    end = datetime.combine(day, datetime.min.time()).replace(hour=WORK_END, minute=0)
    while t < end:
        slots.append(t)
        t += timedelta(minutes=SLOT_MINUTES)
    return slots


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def schedule_week(request):
    doctor_id = request.query_params.get("doctor")
    department_id = request.query_params.get("department")
    start_str = request.query_params.get("start")

    if not doctor_id and not department_id:
        return Response({"detail": "doctor or department is required"}, status=400)

    if start_str:
        try:
            start_date = datetime.strptime(start_str, "%Y-%m-%d").date()
        except ValueError:
            return Response({"detail": "start must be YYYY-MM-DD"}, status=400)
    else:
        today = date.today()
        start_date = today - timedelta(days=today.weekday())

    week_end = start_date + timedelta(days=7)
    appt_qs = Appointment.objects.filter(
        scheduled_at__date__gte=start_date,
        scheduled_at__date__lt=week_end,
    )
    block_qs = ScheduleBlock.objects.filter(
        block_date__gte=start_date,
        block_date__lt=week_end,
    )
    if doctor_id:
        appt_qs = appt_qs.filter(doctor_id=doctor_id)
        block_qs = block_qs.filter(doctor_id=doctor_id)
    if department_id:
        appt_qs = appt_qs.filter(department_id=department_id)
        block_qs = block_qs.filter(department_id=department_id)

    appts_by_key = {}
    for a in appt_qs:
        d = a.scheduled_at.date()
        t = a.scheduled_at.time().replace(second=0, microsecond=0)
        appts_by_key[(d, t)] = a

    blocks_by_key = {}
    for b in block_qs:
        t = b.block_time.replace(second=0, microsecond=0)
        blocks_by_key[(b.block_date, t)] = b

    now = datetime.now()
    days = []
    for i in range(7):
        day = start_date + timedelta(days=i)
        slots = []
        for slot_dt in _generate_slots(day):
            key = (day, slot_dt.time())
            appt = appts_by_key.get(key)
            block = blocks_by_key.get(key)

            if appt:
                status = "cancelled" if appt.status == "cancelled" else "booked"
                slot = {
                    "time": slot_dt.strftime("%H:%M"),
                    "status": status,
                    "appointment_id": appt.id,
                    "patient": f"{appt.patient.last_name} {appt.patient.first_name}",
                    "appointment_status": appt.status,
                }
            elif block:
                slot = {
                    "time": slot_dt.strftime("%H:%M"),
                    "status": "blocked",
                    "block_id": block.id,
                    "block_reason": block.reason,
                }
            elif slot_dt.hour >= LUNCH_START and slot_dt.hour < LUNCH_END:
                slot = {"time": slot_dt.strftime("%H:%M"), "status": "blocked", "block_reason": "Lunch"}
            elif slot_dt < now:
                slot = {"time": slot_dt.strftime("%H:%M"), "status": "past"}
            else:
                slot = {"time": slot_dt.strftime("%H:%M"), "status": "free"}
            slots.append(slot)
        days.append({"date": day.strftime("%Y-%m-%d"), "weekday": day.strftime("%a"), "slots": slots})

    return Response({"start": start_date.strftime("%Y-%m-%d"), "days": days})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def schedule_block(request):
    """
    POST /api/schedule/block/
    body: { "doctor": <id> | null, "department": <id> | null, "date": "YYYY-MM-DD", "time": "HH:MM", "reason": "..." }
    Creates a ScheduleBlock.
    """
    data = request.data
    doctor_id = data.get("doctor")
    department_id = data.get("department")
    date_str = data.get("date")
    time_str = data.get("time")
    reason = data.get("reason", "")

    if not date_str or not time_str:
        return Response({"detail": "date and time are required"}, status=400)

    try:
        block_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        block_time = datetime.strptime(time_str, "%H:%M").time()
    except ValueError:
        return Response({"detail": "invalid date/time format"}, status=400)

    # Prevent duplicate
    existing = ScheduleBlock.objects.filter(
        doctor_id=doctor_id,
        department_id=department_id,
        block_date=block_date,
        block_time=block_time,
    ).first()
    if existing:
        return Response({"id": existing.id, "detail": "already blocked"}, status=200)

    block = ScheduleBlock.objects.create(
        tenant_id=1,
        doctor_id=doctor_id,
        department_id=department_id,
        block_date=block_date,
        block_time=block_time,
        reason=reason,
    )
    return Response({"id": block.id}, status=201)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def schedule_unblock(request, block_id):
    """DELETE /api/schedule/block/<id>/"""
    try:
        ScheduleBlock.objects.get(id=block_id).delete()
        return Response(status=204)
    except ScheduleBlock.DoesNotExist:
        return Response({"detail": "not found"}, status=404)