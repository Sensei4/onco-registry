from datetime import datetime, timedelta, date
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Appointment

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
    """
    GET /api/schedule/?doctor=<id>&department=<id>&start=YYYY-MM-DD
    Returns 7 days of slots (Mon..Sun) starting from Monday of the given week
    (or from `start` if given).
    """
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

    # Build queryset for the week
    week_end = start_date + timedelta(days=7)
    qs = Appointment.objects.filter(
        scheduled_at__date__gte=start_date,
        scheduled_at__date__lt=week_end,
    )
    if doctor_id:
        qs = qs.filter(doctor_id=doctor_id)
    if department_id:
        qs = qs.filter(department_id=department_id)

    # Map appointments by (date, time)
    appts_by_key = {}
    for a in qs:
        d = a.scheduled_at.date()
        t = a.scheduled_at.time().replace(second=0, microsecond=0)
        appts_by_key[(d, t)] = a

    now = datetime.now()
    days = []
    for i in range(7):
        day = start_date + timedelta(days=i)
        slots = []
        for slot_dt in _generate_slots(day):
            key = (day, slot_dt.time())
            appt = appts_by_key.get(key)
            if appt:
                if appt.status == "cancelled":
                    status = "cancelled"
                else:
                    status = "booked"
                slot = {
                    "time": slot_dt.strftime("%H:%M"),
                    "status": status,
                    "appointment_id": appt.id,
                    "patient": f"{appt.patient.last_name} {appt.patient.first_name}",
                    "appointment_status": appt.status,
                }
            else:
                if slot_dt.hour >= LUNCH_START and slot_dt.hour < LUNCH_END:
                    slot = {"time": slot_dt.strftime("%H:%M"), "status": "blocked"}
                elif slot_dt < now:
                    slot = {"time": slot_dt.strftime("%H:%M"), "status": "past"}
                else:
                    slot = {"time": slot_dt.strftime("%H:%M"), "status": "free"}
            slots.append(slot)
        days.append({"date": day.strftime("%Y-%m-%d"), "weekday": day.strftime("%a"), "slots": slots})

    return Response({"start": start_date.strftime("%Y-%m-%d"), "days": days})