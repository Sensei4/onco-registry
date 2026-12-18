import {
  Card, Descriptions, Tabs, Table, Tag, Spin, message, Button, Modal, Form, Input, DatePicker, Select, Switch,
} from 'antd'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import api from '../api'

interface IcdOption {
  value: string
  label: string
}

export default function PatientDetail() {
  const { id } = useParams()
  const [patient, setPatient] = useState<any>(null)
  const [diagnoses, setDiagnoses] = useState<any[]>([])
  const [visits, setVisits] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [treatments, setTreatments] = useState<any[]>([])
  const [histology, setHistology] = useState<any[]>([])
  const [studies, setStudies] = useState<any[]>([])
  const [hospitalizations, setHospitalizations] = useState<any[]>([])
  const [waiting, setWaiting] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Diagnosis form
  const [diagOpen, setDiagOpen] = useState(false)
  const [diagSaving, setDiagSaving] = useState(false)
  const [diagForm] = Form.useForm()
  const [icdOptions, setIcdOptions] = useState<IcdOption[]>([])
  const [icdLoading, setIcdLoading] = useState(false)

  const loadAll = async () => {
    setLoading(true)
    try {
      const p = await api.get(`/patients/${id}/`)
      setPatient(p.data)
      const [d, v, a, t, h, s, hosp, w] = await Promise.all([
        api.get('/diagnoses/', { params: { patient: id } }),
        api.get('/visits/', { params: { patient: id } }),
        api.get('/appointments/', { params: { patient: id } }),
        api.get('/treatments/', { params: { patient: id } }),
        api.get('/histology-reports/', { params: { patient: id } }),
        api.get('/diagnostic-studies/', { params: { patient: id } }),
        api.get('/hospitalizations/', { params: { patient: id } }),
        api.get('/waiting-list/', { params: { patient: id } }),
      ])
      setDiagnoses(d.data.results || d.data)
      setVisits(v.data.results || v.data)
      setAppointments(a.data.results || a.data)
      setTreatments(t.data.results || t.data)
      setHistology(h.data.results || h.data)
      setStudies(s.data.results || s.data)
      setHospitalizations(hosp.data.results || hosp.data)
      setWaiting(w.data.results || w.data)
    } catch {
      message.error('Failed to load patient')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [id])

  const openNewDiagnosis = () => {
    diagForm.resetFields()
    diagForm.setFieldsValue({ stage: 'UNK', diagnosis_date: dayjs(), is_primary: false })
    setIcdOptions([])
    setDiagOpen(true)
  }

  const searchIcd = async (q: string) => {
    if (!q) { setIcdOptions([]); return }
    setIcdLoading(true)
    try {
      const resp = await api.get('/icd11/search/', { params: { q } })
      const items = (resp.data.destinationEntities || []).map((e: any) => ({
        value: e.id,
        label: (e.title || '').replace(/<[^>]+>/g, ''),
      }))
      setIcdOptions(items)
    } catch {
      message.error('ICD-11 search failed')
    } finally {
      setIcdLoading(false)
    }
  }

  const onSelectIcd = (value: string, option: any) => {
    diagForm.setFieldsValue({
      icd11_entity_id: value,
      icd_title: option.label,
      icd_code: value.split('/').pop(), // временно: id как код; позже возьмём theCode
    })
  }

  const saveDiagnosis = async () => {
    try {
      const values = await diagForm.validateFields()
      setDiagSaving(true)
      const payload: any = {
        ...values,
        patient: Number(id),
        diagnosis_date: values.diagnosis_date.format('YYYY-MM-DD'),
      }
      await api.post('/diagnoses/', payload)
      message.success('Diagnosis saved')
      setDiagOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setDiagSaving(false)
    }
  }

  if (loading || !patient) return <Spin style={{ margin: 24 }} />

  return (
    <div style={{ padding: 24 }}>
      <Card title={`${patient.last_name} ${patient.first_name} (${patient.birth_date})`}>
        <Descriptions column={2} size="small">
          <Descriptions.Item label="Gender">{patient.gender}</Descriptions.Item>
          <Descriptions.Item label="National ID">{patient.national_id}</Descriptions.Item>
          <Descriptions.Item label="Insurance">{patient.insurance_number}</Descriptions.Item>
          <Descriptions.Item label="Phone">{patient.phone}</Descriptions.Item>
          <Descriptions.Item label="Email">{patient.email}</Descriptions.Item>
          <Descriptions.Item label="Deceased">{patient.is_deceased ? 'Yes' : 'No'}</Descriptions.Item>
          <Descriptions.Item label="Address" span={2}>{patient.address}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Tabs style={{ marginTop: 16 }} items={[
        {
          key: 'diagnoses', label: 'Diagnoses',
          children: (
            <>
              <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewDiagnosis}>
                New diagnosis
              </Button>
              <Table rowKey="id" dataSource={diagnoses} pagination={false} columns={[
                { title: 'ICD code', dataIndex: 'icd_code' },
                { title: 'Title', dataIndex: 'icd_title' },
                { title: 'Stage', dataIndex: 'stage', render: (v) => <Tag>{v}</Tag> },
                { title: 'TNM', render: (_, r) => `${r.tnm_t || ''}${r.tnm_n || ''}${r.tnm_m || ''}` },
                { title: 'Date', dataIndex: 'diagnosis_date' },
                { title: 'Primary', dataIndex: 'is_primary', render: (v) => v ? 'Yes' : 'No' },
              ]} />
            </>
          ),
        },
        {
          key: 'visits', label: 'Visits',
          children: <Table rowKey="id" dataSource={visits} pagination={false} columns={[
            { title: 'Date', dataIndex: 'visit_date' },
            { title: 'ICD', dataIndex: 'icd_code' },
            { title: 'Result', dataIndex: 'result' },
          ]} />,
        },
        {
          key: 'appointments', label: 'Appointments',
          children: <Table rowKey="id" dataSource={appointments} pagination={false} columns={[
            { title: 'Scheduled', dataIndex: 'scheduled_at' },
            { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
            { title: 'Notes', dataIndex: 'notes' },
          ]} />,
        },
        {
          key: 'treatments', label: 'Treatments',
          children: <Table rowKey="id" dataSource={treatments} pagination={false} columns={[
            { title: 'Type', dataIndex: 'treatment_type' },
            { title: 'Intent', dataIndex: 'intent' },
            { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
            { title: 'Start', dataIndex: 'start_date' },
            { title: 'End', dataIndex: 'end_date' },
            { title: 'Courses', render: (_, r) => (r.chemo_courses || []).length },
          ]} />,
        },
        {
          key: 'histology', label: 'Histology',
          children: <Table rowKey="id" dataSource={histology} pagination={false} columns={[
            { title: 'Sample date', dataIndex: 'sample_date' },
            { title: 'Morphology', dataIndex: 'morphology_code' },
            { title: 'Grade', dataIndex: 'grade' },
            { title: 'Conclusion', dataIndex: 'conclusion' },
          ]} />,
        },
        {
          key: 'studies', label: 'Diagnostics',
          children: <Table rowKey="id" dataSource={studies} pagination={false} columns={[
            { title: 'Type', dataIndex: 'study_type' },
            { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
            { title: 'Ordered', dataIndex: 'ordered_date' },
            { title: 'Performed', dataIndex: 'performed_date' },
            { title: 'Result', dataIndex: 'result' },
          ]} />,
        },
        {
          key: 'hospitalizations', label: 'Hospitalizations',
          children: <Table rowKey="id" dataSource={hospitalizations} pagination={false} columns={[
            { title: 'Admission', dataIndex: 'admission_date' },
            { title: 'Discharge', dataIndex: 'discharge_date' },
            { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
            { title: 'Bed', dataIndex: 'bed_number' },
          ]} />,
        },
        {
          key: 'waiting', label: 'Waiting list',
          children: <Table rowKey="id" dataSource={waiting} pagination={false} columns={[
            { title: 'Priority', dataIndex: 'priority', render: (v) => <Tag>{v}</Tag> },
            { title: 'Requested', dataIndex: 'requested_date' },
            { title: 'Status', dataIndex: 'status' },
          ]} />,
        },
      ]} />

      <Modal
        open={diagOpen}
        title="New diagnosis"
        onOk={saveDiagnosis}
        onCancel={() => setDiagOpen(false)}
        confirmLoading={diagSaving}
        destroyOnClose
        width={640}
      >
        <Form form={diagForm} layout="vertical">
          <Form.Item label="Search ICD-11">
            <Select
              showSearch
              filterOption={false}
              onSearch={searchIcd}
              onChange={onSelectIcd}
              loading={icdLoading}
              options={icdOptions}
              placeholder="Type to search ICD-11"
            />
          </Form.Item>
          <Form.Item name="icd11_entity_id" hidden><Input /></Form.Item>
          <Form.Item name="icd_code" label="ICD code" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="icd_title" label="ICD title"><Input /></Form.Item>
          <Form.Item name="stage" label="Stage" rules={[{ required: true }]}>
            <Select options={[
              { value: '0', label: 'Stage 0' },
              { value: 'I', label: 'Stage I' },
              { value: 'II', label: 'Stage II' },
              { value: 'III', label: 'Stage III' },
              { value: 'IV', label: 'Stage IV' },
              { value: 'UNK', label: 'Unknown' },
            ]} />
          </Form.Item>
          <Form.Item name="diagnosis_date" label="Diagnosis date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="is_primary" label="Primary" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="tnm_t" label="TNM T"><Input /></Form.Item>
          <Form.Item name="tnm_n" label="TNM N"><Input /></Form.Item>
          <Form.Item name="tnm_m" label="TNM M"><Input /></Form.Item>
          <Form.Item name="histology" label="Histology"><Input /></Form.Item>
          <Form.Item name="morphology_code" label="Morphology code (ICD-O-3)"><Input /></Form.Item>
          <Form.Item name="localization" label="Localization"><Input /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}