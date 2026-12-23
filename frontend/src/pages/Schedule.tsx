import { Button, Card, Select, Segmented, Space, Table, Tag, message, Modal, Form, DatePicker, Input } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import api from '../api'

interface Slot {
  time: string
  status: 'free' | 'booked' | 'past' | 'blocked' | 'cancelled'
  appointment_id?: number
  patient?: string
  appointment_status?: string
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
  blocked: '#8c8c8c',
  cancelled: '#ffadd2',
}

export default function Schedule() {
  const [mode, setMode] = useState<'doctor' | 'department'>('doctor')
  const [doctors, setDoctors] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [selectedId, setSelectedId] = useState<number | undefined>(undefined)
  const [weekStart, setWeekStart] = useState<Dayjs>(dayjs().startOf('week').add(1, 'day')) // Monday
  const [days, setDays] = useState<DayData[]>([])
  const [loading, setLoading] = useState(false)

  // New appointment modal
  const [modalOpen, setModalOpen] = useState(false)
  const [modalSaving, setModalSaving] = useState(false)
  const [modalForm] = Form.useForm()
  const [patients, setPatients] = useState<any[]>([])
  const [patientSearch, setPatientSearch] = useState('')
  const [prefill, setPrefill] = useState<{ date: string; time: string } | null>(null)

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
    })
    setModalOpen(true)
    if (patients.length === 0) {
      api.get('/patients/', { params: { page_size: 100 } })
        .then((r) => setPatients(r.data.results || r.data))
        .catch(() => {})
    }
  }

  const searchPatients = async (q: string) => {
    setPatientSearch(q)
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
      // сохраняем как UTC-время без сдвига: "YYYY-MM-DDTHH:mm:00Z"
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

  // Build table data: rows = times, columns = days
  const timeRows = useMemo(() => {
    if (!days.length) return []
    const times = days[0].slots.map((s) => s.time)
    return times.map((t, idx) => {
      const row: any = { time: t, key: t }
      days.forEach((d) => {
        const slot = d.slots[idx]
        row[d.date] = slot
      })
      return row
    })
  }, [days])

  const columns: any[] = [
    { title: 'Time', dataIndex: 'time', fixed: 'left', width: 70 },
    ...days.map((d) => ({
      title: `${d.weekday} ${d.date.slice(5)}`,
      dataIndex: d.date,
      width: 140,
      render: (slot: Slot) => {
        if (!slot) return null
        const bg = STATUS_COLORS[slot.status] || '#fff'
        const clickable = slot.status === 'free'
        return (
          <div
            onClick={() => clickable && openNewAppointment(d.date, slot.time)}
            style={{
              background: bg,
              padding: '4px 6px',
              borderRadius: 4,
              cursor: clickable ? 'pointer' : 'default',
              fontSize: 12,
              minHeight: 24,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={
              slot.status === 'booked'
                ? `${slot.patient} (${slot.appointment_status})`
                : slot.status
            }
          >
            {slot.status === 'booked' ? slot.patient : slot.status}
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

      <Modal
        open={modalOpen}
        title="New appointment"
        onOk={saveAppointment}
        onCancel={() => setModalOpen(false)}
        confirmLoading={modalSaving}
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
    </Space>
  )
}