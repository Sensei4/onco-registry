import { Card, Descriptions, Tabs, Table, Tag, Spin, message } from 'antd'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api'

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

  useEffect(() => {
    const load = async () => {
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
      } catch (e: any) {
        message.error('Failed to load patient')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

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
          children: <Table rowKey="id" dataSource={diagnoses} pagination={false} columns={[
            { title: 'ICD code', dataIndex: 'icd_code' },
            { title: 'Title', dataIndex: 'icd_title' },
            { title: 'Stage', dataIndex: 'stage', render: (v) => <Tag>{v}</Tag> },
            { title: 'TNM', render: (_, r) => `${r.tnm_t || ''}${r.tnm_n || ''}${r.tnm_m || ''}` },
            { title: 'Date', dataIndex: 'diagnosis_date' },
            { title: 'Primary', dataIndex: 'is_primary', render: (v) => v ? 'Yes' : 'No' },
          ]} />,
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
    </div>
  )
}