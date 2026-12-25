import { Button, Card, Select, Segmented, Space, Table, message, Modal, Form, DatePicker, Input } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import api from '../api'

interface Slot {
  time: string
  status: 'free' | 'booked' | 'past' | 'blocked' | 'cancelled'
  appointment_id?: number
  patient?: string
  appointment_status?: string
  block_id?: number
  block_reason?: string
}

interface DayData {
  date: string
  weekday: string
  slots: Slot[]
}

const STATUS_COLORS: Record<string, string> = {
  free: '#b7eb8f',
  booked: '#91caff',
  past: '#d9d9d9',
  blocked: '#595959',
  'blocked-lunch': '#bfbfbf',
  cancelled: '#ffadd2',
}

export default function Schedule() {
  const [mode, setMode] = useState<'doctor' | 'department'>('doctor')
  const [doctors, setDoctors] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [selectedId, setSelectedId] = useState<number | undefined>(undefined)
  const [weekStart, setWeekStart] = useState<Dayjs>(dayjs().startOf('week').add(1, 'day'))
  const [days, setDays] = useState<DayData[]>([])
  const [loading, setLoading] = useState(false)

  // "Now" state, updated every minute
  const [now, setNow] = useState<Dayjs>(dayjs())
  useEffect(() => {
    const t = setInterval(() => setNow(dayjs()), 60_000)
    return () => clearInterval(t)
  }, [])

  // New appointment
  const [modalOpen, setModalOpen] = useState(false)
  const [modalSaving, setModalSaving] = useState(false)
  const [modalForm] = Form.useForm()
  const [patients, setPatients] = useState<any[]>([])
  const [prefill, setPrefill] = useState<{ date: string; time: string } | null>(null)

  // Appointment details
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailSaving, setDetailSaving] = useState(false)
  const [detailForm] = Form.useForm()
  const [detailAppt, setDetailAppt] = useState<Slot | null>(null)

  // Block slot
  const [blockOpen, setBlockOpen] = useState(false)
  const [blockSaving, setBlockSaving] = useState(false)
  const [blockForm] = Form.useForm()
  const [blockTarget, setBlockTarget] = useState<{ date: string; time: string } | null>(null)

  useEffect(() => {
    api.get('/doctors/').then((r) => setDoctors(r.data.results || r.data)).catch(() => {})
    api.get('/departments/').then((r) => setDepartments(r.data.results || r.data)).catch(() => {})
  }, [])

  const load = async () => {
    if (!selectedId) return
    setLoading(true)
    try {
      const params: any = { start: weekStart.format('YYYY-MM-DD') }
      if (mode === 'doctor') params.doctor = selectedId
      else params.department = selectedId
      const resp = await api.get('/schedule/', { params })
      setDays(resp.data.days || [])
    } catch {
      message.error('Failed to load schedule')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [mode, selectedId, weekStart])

  const openNewAppointment = (date: string, time: string) => {
    setPrefill({ date, time })
    modalForm.resetFields()
    modalForm.setFieldsValue({
      date: dayjs(date),
      time: dayjs(time, 'HH:mm'),
      status: 'scheduled',
      doctor: mode === 'doctor' ? selectedId : undefined,
      department: mode === 'department' ? selectedId : undefined,
    })
    setModalOpen(true)
    if (patients.length === 0) {
      api.get('/patients/', { params: { page_size: 100 } })
        .then((r) => setPatients(r.data.results || r.data))
        .catch(() => {})
    }
  }

  const searchPatients = async (q: string) => {
    try {
      const r = await api.get('/patients/', { params: { search: q, page_size: 50 } })
      setPatients(r.data.results || r.data)
    } catch {}
  }

  const saveAppointment = async () => {
    try {
      const values = await modalForm.validateFields()
      setModalSaving(true)
      const dateStr = values.date.format('YYYY-MM-DD')
      const timeStr = values.time.format('HH:mm')
      const scheduledAt = `${dateStr}T${timeStr}:00Z`
      await api.post('/appointments/', {
        patient: values.patient,
        doctor: values.doctor || (mode === 'doctor' ? selectedId : undefined),
        department: values.department || (mode === 'department' ? selectedId : undefined),
        tenant: 1,
        scheduled_at: scheduledAt,
        status: values.status,
        notes: values.notes || '',
      })
      message.success('Appointment saved')
      setModalOpen(false)
      load()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setModalSaving(false)
    }
  }

  const openAppointmentDetail = (slot: Slot) => {
    if (!slot.appointment_id) return
    setDetailAppt(slot)
    detailForm.setFieldsValue({ status: slot.appointment_status || 'scheduled' })
    setDetailOpen(true)
  }

  const saveAppointmentStatus = async () => {
    if (!detailAppt?.appointment_id) return
    try {
      const values = await detailForm.validateFields()
      setDetailSaving(true)
      await api.patch(`/appointments/${detailAppt.appointment_id}/`, { status: values.status })
      message.success('Status updated')
      setDetailOpen(false)
      load()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setDetailSaving(false)
    }
  }

  const cancelAppointment = async () => {
    if (!detailAppt?.appointment_id) return
    setDetailSaving(true)
    try {
      await api.patch(`/appointments/${detailAppt.appointment_id}/`, { status: 'cancelled' })
      message.success('Appointment cancelled')
      setDetailOpen(false)
      load()
    } catch {
      message.error('Cancel failed')
    } finally {
      setDetailSaving(false)
    }
  }

  const freeSlot = async () => {
    if (!detailAppt?.appointment_id) return
    setDetailSaving(true)
    try {
      await api.delete(`/appointments/${detailAppt.appointment_id}/`)
      message.success('Slot freed')
      setDetailOpen(false)
      load()
    } catch {
      message.error('Free slot failed')
    } finally {
      setDetailSaving(false)
    }
  }

  const openBlockSlot = (date: string, time: string) => {
    setBlockTarget({ date, time })
    blockForm.resetFields()
    blockForm.setFieldsValue({ reason: 'Doctor unavailable' })
    setBlockOpen(true)
  }

  const saveBlock = async () => {
    if (!blockTarget) return
    try {
      const values = await blockForm.validateFields()
      setBlockSaving(true)
      await api.post('/schedule/block/', {
        doctor: mode === 'doctor' ? selectedId : undefined,
        department: mode === 'department' ? selectedId : undefined,
        date: blockTarget.date,
        time: blockTarget.time,
        reason: values.reason || '',
      })
      message.success('Slot blocked')
      setBlockOpen(false)
      load()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Block failed'))
    } finally {
      setBlockSaving(false)
    }
  }

  const unblockSlot = async (blockId: number) => {
    try {
      await api.delete(`/schedule/block/${blockId}/`)
      message.success('Slot unblocked')
      load()
    } catch {
      message.error('Unblock failed')
    }
  }

  // Current day and current 30-minute slot
  const todayStr = now.format('YYYY-MM-DD')
  const currentSlot = useMemo(() => {
    const m = now.minute()
    const roundedMinute = m < 30 ? '00' : '30'
    return `${now.hour().toString().padStart(2, '0')}:${roundedMinute}`
  }, [now])

  const timeRows = useMemo(() => {
    if (!days.length) return []
    const times = days[0].slots.map((s) => s.time)
    return times.map((t, idx) => {
      const row: any = { time: t, key: t }
      days.forEach((d) => {
        row[d.date] = d.slots[idx]
      })
      return row
    })
  }, [days])

  const columns: any[] = [
    { title: 'Time', dataIndex: 'time', fixed: 'left', width: 70 },
    ...days.map((d) => ({
      title: (
        <span
          style={{
            fontWeight: d.date === todayStr ? 700 : 400,
            color: d.date === todayStr ? '#1677ff' : undefined,
            borderBottom: d.date === todayStr ? '2px solid #1677ff' : undefined,
            paddingBottom: 2,
          }}
        >
          {d.weekday} {d.date.slice(5)}
        </span>
      ),
      dataIndex: d.date,
      width: 140,
      render: (slot: Slot) => {
        if (!slot) return null
        const isLunch = slot.status === 'blocked' && slot.block_reason === 'Lunch' && !slot.block_id
        const isUserBlocked = slot.status === 'blocked' && !!slot.block_id
        const bg = isLunch
          ? STATUS_COLORS['blocked-lunch']
          : STATUS_COLORS[slot.status] || '#fff'

        const isToday = d.date === todayStr
        const isNow = isToday && slot.time === currentSlot

        const clickable =
          slot.status === 'free' ||
          slot.status === 'booked' ||
          slot.status === 'cancelled' ||
          isUserBlocked

        const onClick = () => {
          if (slot.status === 'free') openNewAppointment(d.date, slot.time)
          else if (slot.status === 'booked' || slot.status === 'cancelled') openAppointmentDetail(slot)
          else if (isUserBlocked) unblockSlot(slot.block_id!)
        }

        let label = slot.status
        if (slot.status === 'booked' || slot.status === 'cancelled') {
          label = slot.patient || slot.status
        } else if (slot.status === 'blocked') {
          label = slot.block_reason ? `blocked: ${slot.block_reason}` : 'blocked'
        }

        const tooltip =
          slot.status === 'booked'
            ? `${slot.patient} (${slot.appointment_status})`
            : slot.status === 'cancelled'
              ? `${slot.patient} (cancelled) — click to manage`
              : slot.status === 'blocked'
                ? `blocked${slot.block_reason ? ': ' + slot.block_reason : ''}${isUserBlocked ? ' (click to unblock)' : ''}`
                : slot.status

        return (
          <div
            onClick={clickable ? onClick : undefined}
            style={{
              background: bg,
              color: isLunch ? '#fff' : undefined,
              padding: '4px 6px',
              borderRadius: 4,
              cursor: clickable ? 'pointer' : 'default',
              fontSize: 12,
              minHeight: 24,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              boxShadow: isNow ? 'inset 0 0 0 2px #1677ff' : undefined,
            }}
            title={tooltip}
          >
            {label}
          </div>
        )
      },
    })),
  ]

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Card size="small">
        <Space wrap>
          <Segmented
            value={mode}
            onChange={(v) => { setMode(v as any); setSelectedId(undefined) }}
            options={[
              { label: 'By doctor', value: 'doctor' },
              { label: 'By cabinet', value: 'department' },
            ]}
          />
          {mode === 'doctor' ? (
            <Select
              placeholder="Select doctor"
              style={{ width: 240 }}
              value={selectedId}
              onChange={setSelectedId}
              options={doctors.map((d) => ({ value: d.id, label: d.full_name }))}
            />
          ) : (
            <Select
              placeholder="Select cabinet/department"
              style={{ width: 240 }}
              value={selectedId}
              onChange={setSelectedId}
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
            />
          )}
          <Button onClick={() => setWeekStart(weekStart.subtract(1, 'week'))}>◀ Prev</Button>
          <Button onClick={() => setWeekStart(dayjs().startOf('week').add(1, 'day'))}>Today</Button>
          <Button onClick={() => setWeekStart(weekStart.add(1, 'week'))}>Next ▶</Button>
          <span style={{ marginLeft: 8 }}>{weekStart.format('YYYY-MM-DD')} — {weekStart.add(6, 'day').format('YYYY-MM-DD')}</span>
        </Space>
      </Card>

      <Card size="small" bodyStyle={{ padding: 8 }}>
        <Space size={16} style={{ marginBottom: 8 }}>
          {Object.entries(STATUS_COLORS).map(([k, c]) => (
            <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 12, height: 12, background: c, display: 'inline-block', borderRadius: 2 }} />
              {k}
            </span>
          ))}
        </Space>
        <Table
          size="small"
          loading={loading}
          rowKey="time"
          dataSource={timeRows}
          columns={columns}
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* New appointment */}
      <Modal
        open={modalOpen}
        title="New appointment"
        onCancel={() => setModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalOpen(false)}>Cancel</Button>,
          <Button key="block" onClick={() => {
            if (prefill) { setModalOpen(false); openBlockSlot(prefill.date, prefill.time) }
          }}>
            Block slot
          </Button>,
          <Button key="ok" type="primary" loading={modalSaving} onClick={saveAppointment}>OK</Button>,
        ]}
        destroyOnClose
        width={520}
      >
        <Form form={modalForm} layout="vertical" className="modal-grid">
          <Form.Item name="patient" label="Patient" rules={[{ required: true }]}>
            <Select
              showSearch
              filterOption={false}
              onSearch={searchPatients}
              options={patients.map((p) => ({ value: p.id, label: `${p.last_name} ${p.first_name}` }))}
              placeholder="Search patient"
            />
          </Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="time" label="Time" rules={[{ required: true }]}>
            <DatePicker picker="time" format="HH:mm" minuteStep={30} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={[
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'no_show', label: 'No show' },
            ]} />
          </Form.Item>
          <Form.Item name="doctor" label="Doctor">
            <Select allowClear options={doctors.map((d) => ({ value: d.id, label: d.full_name }))} />
          </Form.Item>
          <Form.Item name="department" label="Department">
            <Select allowClear options={departments.map((d) => ({ value: d.id, label: d.name }))} />
          </Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      {/* Appointment details */}
      <Modal
        open={detailOpen}
        title="Appointment details"
        onCancel={() => setDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailOpen(false)}>Close</Button>,
          <Button key="free" loading={detailSaving} onClick={freeSlot}>
            Free slot
          </Button>,
          <Button key="cancel" danger loading={detailSaving} onClick={cancelAppointment}>
            Cancel appointment
          </Button>,
          <Button key="save" type="primary" loading={detailSaving} onClick={saveAppointmentStatus}>
            Save status
          </Button>,
        ]}
        destroyOnClose
        width={460}
      >
        {detailAppt && (
          <Form form={detailForm} layout="vertical" className="modal-grid">
            <div style={{ marginBottom: 8 }}><b>Patient:</b> {detailAppt.patient}</div>
            <div style={{ marginBottom: 8 }}><b>Time:</b> {detailAppt.time}</div>
            <Form.Item name="status" label="Status">
              <Select options={[
                { value: 'scheduled', label: 'Scheduled' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' },
                { value: 'no_show', label: 'No show' },
              ]} />
            </Form.Item>
          </Form>
        )}
      </Modal>

      {/* Block slot */}
      <Modal
        open={blockOpen}
        title="Block slot"
        onOk={saveBlock}
        onCancel={() => setBlockOpen(false)}
        confirmLoading={blockSaving}
        destroyOnClose
        width={420}
      >
        {blockTarget && (
          <Form form={blockForm} layout="vertical" className="modal-grid">
            <div style={{ marginBottom: 8 }}><b>Date:</b> {blockTarget.date}</div>
            <div style={{ marginBottom: 8 }}><b>Time:</b> {blockTarget.time}</div>
            <Form.Item name="reason" label="Reason">
              <Input placeholder="e.g. Doctor on vacation, Lunch, Meeting" />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </Space>
  )
}