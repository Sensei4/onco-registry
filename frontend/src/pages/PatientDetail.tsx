import {
  Card, Descriptions, Tabs, Table, Tag, Spin, message, Button, Modal, Form, Input,
  DatePicker, Select, Switch, Row, Col,
} from 'antd'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import api from '../api'
import { ArrowLeftOutlined } from '@ant-design/icons'

interface IcdOption {
  value: string
  label: string
}

const fmtDate = (v?: string | null) => (v ? dayjs(v).format('YYYY-MM-DD') : '')
const fmtDateTime = (v?: string | null) =>
  v ? dayjs(v).format('YYYY-MM-DD HH:mm') : ''

export default function PatientDetail() {
  const { id } = useParams()
  const nav = useNavigate()

  // --- Data ---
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

  // --- Directories ---
  const [doctors, setDoctors] = useState<any[]>([])
  const [facilities, setFacilities] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])

  // --- Diagnosis form ---
  const [diagOpen, setDiagOpen] = useState(false)
  const [diagSaving, setDiagSaving] = useState(false)
  const [diagForm] = Form.useForm()
  const [icdOptions, setIcdOptions] = useState<IcdOption[]>([])
  const [icdLoading, setIcdLoading] = useState(false)

  // --- Appointment form ---
  const [apptOpen, setApptOpen] = useState(false)
  const [apptSaving, setApptSaving] = useState(false)
  const [apptForm] = Form.useForm()

  // --- Treatment form ---
  const [treatOpen, setTreatOpen] = useState(false)
  const [treatSaving, setTreatSaving] = useState(false)
  const [treatForm] = Form.useForm()

  // --- Histology form ---
  const [histOpen, setHistOpen] = useState(false)
  const [histSaving, setHistSaving] = useState(false)
  const [histForm] = Form.useForm()

  // --- Diagnostics form ---
  const [studyOpen, setStudyOpen] = useState(false)
  const [studySaving, setStudySaving] = useState(false)
  const [studyForm] = Form.useForm()

  // --- Hospitalization form ---
  const [hospOpen, setHospOpen] = useState(false)
  const [hospSaving, setHospSaving] = useState(false)
  const [hospForm] = Form.useForm()

  // --- Waiting list form ---
  const [waitOpen, setWaitOpen] = useState(false)
  const [waitSaving, setWaitSaving] = useState(false)
  const [waitForm] = Form.useForm()

  // --- Loaders ---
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

  useEffect(() => {
    api.get('/doctors/').then((r) => setDoctors(r.data.results || r.data)).catch(() => {})
    api.get('/facilities/').then((r) => setFacilities(r.data.results || r.data)).catch(() => {})
    api.get('/departments/').then((r) => setDepartments(r.data.results || r.data)).catch(() => {})
  }, [])

  // --- Diagnosis handlers ---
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
      icd_code: value.split('/').pop(),
    })
  }

  const saveDiagnosis = async () => {
    try {
      const values = await diagForm.validateFields()
      setDiagSaving(true)
      await api.post('/diagnoses/', {
        ...values,
        patient: Number(id),
        diagnosis_date: values.diagnosis_date.format('YYYY-MM-DD'),
      })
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

  // --- Appointment handlers ---
  const openNewAppointment = () => {
    apptForm.resetFields()
    apptForm.setFieldsValue({ status: 'scheduled', scheduled_at: dayjs() })
    setApptOpen(true)
  }

  const saveAppointment = async () => {
    try {
      const values = await apptForm.validateFields()
      setApptSaving(true)
      await api.post('/appointments/', {
        ...values,
        patient: Number(id),
        tenant: patient.tenant,
        scheduled_at: values.scheduled_at.toISOString(),
      })
      message.success('Appointment saved')
      setApptOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setApptSaving(false)
    }
  }

  // --- Treatment handlers ---
  const openNewTreatment = () => {
    treatForm.resetFields()
    treatForm.setFieldsValue({ treatment_type: 'chemotherapy', intent: 'curative', status: 'planned' })
    setTreatOpen(true)
  }

  const saveTreatment = async () => {
    try {
      const values = await treatForm.validateFields()
      setTreatSaving(true)
      const resp = await api.post('/treatments/', {
        patient: Number(id),
        tenant: patient.tenant,
        treatment_type: values.treatment_type,
        intent: values.intent,
        status: values.status,
        start_date: values.start_date ? values.start_date.format('YYYY-MM-DD') : null,
        end_date: values.end_date ? values.end_date.format('YYYY-MM-DD') : null,
        notes: values.notes || '',
      })
      if (values.course_number) {
        await api.post('/chemo-courses/', {
          treatment: resp.data.id,
          course_number: Number(values.course_number),
          regimen: values.regimen || '',
          start_date: values.start_date
            ? values.start_date.format('YYYY-MM-DD')
            : dayjs().format('YYYY-MM-DD'),
          status: 'planned',
        })
      }
      message.success('Treatment saved')
      setTreatOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setTreatSaving(false)
    }
  }

  // --- Histology handlers ---
  const openNewHistology = () => {
    histForm.resetFields()
    histForm.setFieldsValue({ sample_date: dayjs(), grade: 'UNK' })
    setHistOpen(true)
  }

  const saveHistology = async () => {
    try {
      const values = await histForm.validateFields()
      setHistSaving(true)
      await api.post('/histology-reports/', {
        ...values,
        patient: Number(id),
        tenant: patient.tenant,
        sample_date: values.sample_date.format('YYYY-MM-DD'),
        report_date: values.report_date ? values.report_date.format('YYYY-MM-DD') : null,
      })
      message.success('Histology saved')
      setHistOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setHistSaving(false)
    }
  }

  // --- Diagnostics handlers ---
  const openNewStudy = () => {
    studyForm.resetFields()
    studyForm.setFieldsValue({ study_type: 'ct', status: 'ordered', ordered_date: dayjs() })
    setStudyOpen(true)
  }

  const saveStudy = async () => {
    try {
      const values = await studyForm.validateFields()
      setStudySaving(true)
      await api.post('/diagnostic-studies/', {
        ...values,
        patient: Number(id),
        tenant: patient.tenant,
        ordered_date: values.ordered_date.format('YYYY-MM-DD'),
        performed_date: values.performed_date ? values.performed_date.format('YYYY-MM-DD') : null,
      })
      message.success('Study saved')
      setStudyOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setStudySaving(false)
    }
  }

  // --- Hospitalization handlers ---
  const openNewHosp = () => {
    hospForm.resetFields()
    hospForm.setFieldsValue({ status: 'planned', admission_date: dayjs() })
    setHospOpen(true)
  }

  const saveHosp = async () => {
    try {
      const values = await hospForm.validateFields()
      setHospSaving(true)
      await api.post('/hospitalizations/', {
        ...values,
        patient: Number(id),
        tenant: patient.tenant,
        admission_date: values.admission_date.format('YYYY-MM-DD'),
        discharge_date: values.discharge_date ? values.discharge_date.format('YYYY-MM-DD') : null,
      })
      message.success('Hospitalization saved')
      setHospOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setHospSaving(false)
    }
  }

  // --- Waiting list handlers ---
  const openNewWait = () => {
    waitForm.resetFields()
    waitForm.setFieldsValue({ priority: 'normal', status: 'waiting', requested_date: dayjs() })
    setWaitOpen(true)
  }

  const saveWait = async () => {
    try {
      const values = await waitForm.validateFields()
      setWaitSaving(true)
      await api.post('/waiting-list/', {
        ...values,
        patient: Number(id),
        tenant: patient.tenant,
        requested_date: values.requested_date.format('YYYY-MM-DD'),
      })
      message.success('Waiting list entry saved')
      setWaitOpen(false)
      loadAll()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setWaitSaving(false)
    }
  }

  if (loading || !patient) return <Spin style={{ margin: 24 }} />

  return (
    <div style={{ padding: 16 }}>

      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => nav('/patients')}
        style={{ marginBottom: 12 }}
      >
        Back to patients
      </Button>

      {/* Patient header */}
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

      <Tabs
        style={{ marginTop: 12 }}
        items={[
          {
            key: 'diagnoses', label: 'Diagnoses',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewDiagnosis}>
                  New diagnosis
                </Button>
                <Table size="small" rowKey="id" dataSource={diagnoses} pagination={false} columns={[
                  { title: 'ICD code', dataIndex: 'icd_code' },
                  { title: 'Title', dataIndex: 'icd_title' },
                  { title: 'Stage', dataIndex: 'stage', render: (v) => <Tag>{v}</Tag> },
                  { title: 'TNM', render: (_, r) => `${r.tnm_t || ''}${r.tnm_n || ''}${r.tnm_m || ''}` },
                  { title: 'Date', dataIndex: 'diagnosis_date', render: fmtDate },
                  { title: 'Primary', dataIndex: 'is_primary', render: (v) => (v ? 'Yes' : 'No') },
                ]} />
              </>
            ),
          },
          {
            key: 'visits', label: 'Visits',
            children: <Table size="small" rowKey="id" dataSource={visits} pagination={false} columns={[
              { title: 'Date', dataIndex: 'visit_date', render: fmtDateTime },
              { title: 'ICD', dataIndex: 'icd_code' },
              { title: 'Result', dataIndex: 'result' },
            ]} />,
          },
          {
            key: 'appointments', label: 'Appointments',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewAppointment}>
                  New appointment
                </Button>
                <Table size="small" rowKey="id" dataSource={appointments} pagination={false} columns={[
                  { title: 'Scheduled', dataIndex: 'scheduled_at', render: fmtDateTime },
                  { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
                  { title: 'Notes', dataIndex: 'notes' },
                ]} />
              </>
            ),
          },
          {
            key: 'treatments', label: 'Treatments',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewTreatment}>
                  New treatment
                </Button>
                <Table size="small" rowKey="id" dataSource={treatments} pagination={false} columns={[
                  { title: 'Type', dataIndex: 'treatment_type' },
                  { title: 'Intent', dataIndex: 'intent' },
                  { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
                  { title: 'Start', dataIndex: 'start_date', render: fmtDate },
                  { title: 'End', dataIndex: 'end_date', render: fmtDate },
                  { title: 'Courses', render: (_, r) => (r.chemo_courses || []).length },
                ]} />
              </>
            ),
          },
          {
            key: 'histology', label: 'Histology',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewHistology}>
                  New histology
                </Button>
                <Table size="small" rowKey="id" dataSource={histology} pagination={false} columns={[
                  { title: 'Sample date', dataIndex: 'sample_date', render: fmtDate },
                  { title: 'Morphology', dataIndex: 'morphology_code' },
                  { title: 'Grade', dataIndex: 'grade' },
                  { title: 'Conclusion', dataIndex: 'conclusion' },
                ]} />
              </>
            ),
          },
          {
            key: 'studies', label: 'Diagnostics',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewStudy}>
                  New study
                </Button>
                <Table size="small" rowKey="id" dataSource={studies} pagination={false} columns={[
                  { title: 'Type', dataIndex: 'study_type' },
                  { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
                  { title: 'Ordered', dataIndex: 'ordered_date', render: fmtDate },
                  { title: 'Performed', dataIndex: 'performed_date', render: fmtDate },
                  { title: 'Result', dataIndex: 'result' },
                ]} />
              </>
            ),
          },
          {
            key: 'hospitalizations', label: 'Hospitalizations',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewHosp}>
                  New hospitalization
                </Button>
                <Table size="small" rowKey="id" dataSource={hospitalizations} pagination={false} columns={[
                  { title: 'Admission', dataIndex: 'admission_date', render: fmtDate },
                  { title: 'Discharge', dataIndex: 'discharge_date', render: fmtDate },
                  { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
                  { title: 'Bed', dataIndex: 'bed_number' },
                ]} />
              </>
            ),
          },
          {
            key: 'waiting', label: 'Waiting list',
            children: (
              <>
                <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewWait}>
                  New waiting list entry
                </Button>
                <Table size="small" rowKey="id" dataSource={waiting} pagination={false} columns={[
                  { title: 'Priority', dataIndex: 'priority', render: (v) => <Tag>{v}</Tag> },
                  { title: 'Requested', dataIndex: 'requested_date', render: fmtDate },
                  { title: 'Status', dataIndex: 'status' },
                ]} />
              </>
            ),
          },
        ]}
      />

      {/* Diagnosis modal */}
      <Modal open={diagOpen} title="New diagnosis" onOk={saveDiagnosis} onCancel={() => setDiagOpen(false)} confirmLoading={diagSaving} destroyOnClose width={720}>
        <Form form={diagForm} layout="vertical" className="modal-grid">
          <Form.Item label="Search ICD-11">
            <Select showSearch filterOption={false} onSearch={searchIcd} onChange={onSelectIcd} loading={icdLoading} options={icdOptions} placeholder="Type to search ICD-11" />
          </Form.Item>
          <Form.Item name="icd11_entity_id" hidden><Input /></Form.Item>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="icd_code" label="ICD code" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="icd_title" label="ICD title"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="stage" label="Stage" rules={[{ required: true }]}>
                <Select options={[
                  { value: '0', label: 'Stage 0' }, { value: 'I', label: 'Stage I' },
                  { value: 'II', label: 'Stage II' }, { value: 'III', label: 'Stage III' },
                  { value: 'IV', label: 'Stage IV' }, { value: 'UNK', label: 'Unknown' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="diagnosis_date" label="Diagnosis date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={8}><Form.Item name="tnm_t" label="TNM T"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="tnm_n" label="TNM N"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="tnm_m" label="TNM M"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="histology" label="Histology"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="morphology_code" label="Morphology code (ICD-O-3)"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="localization" label="Localization"><Input /></Form.Item></Col>
            <Col span={12}>
              <Form.Item name="is_primary" label="Primary" valuePropName="checked"><Switch /></Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      {/* Appointment modal */}
      <Modal open={apptOpen} title="New appointment" onOk={saveAppointment} onCancel={() => setApptOpen(false)} confirmLoading={apptSaving} destroyOnClose>
        <Form form={apptForm} layout="vertical" className="modal-grid">
          <Form.Item name="scheduled_at" label="Scheduled at" rules={[{ required: true }]}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={[
              { value: 'scheduled', label: 'Scheduled' }, { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' }, { value: 'no_show', label: 'No show' },
            ]} />
          </Form.Item>
          <Form.Item name="doctor" label="Doctor">
            <Select allowClear options={doctors.map((d) => ({ value: d.id, label: d.full_name }))} />
          </Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      {/* Treatment modal */}
      <Modal open={treatOpen} title="New treatment" onOk={saveTreatment} onCancel={() => setTreatOpen(false)} confirmLoading={treatSaving} destroyOnClose width={720}>
        <Form form={treatForm} layout="vertical" className="modal-grid">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="treatment_type" label="Treatment type" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'chemotherapy', label: 'Chemotherapy' }, { value: 'radiotherapy', label: 'Radiotherapy' },
                  { value: 'surgery', label: 'Surgery' }, { value: 'hormone', label: 'Hormone therapy' },
                  { value: 'targeted', label: 'Targeted therapy' }, { value: 'immunotherapy', label: 'Immunotherapy' },
                  { value: 'other', label: 'Other' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="intent" label="Intent" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'curative', label: 'Curative' }, { value: 'adjuvant', label: 'Adjuvant' },
                  { value: 'neoadjuvant', label: 'Neoadjuvant' }, { value: 'palliative', label: 'Palliative' },
                  { value: 'diagnostic', label: 'Diagnostic' }, { value: 'other', label: 'Other' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'planned', label: 'Planned' }, { value: 'active', label: 'Active' },
                  { value: 'completed', label: 'Completed' }, { value: 'cancelled', label: 'Cancelled' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="start_date" label="Start date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="end_date" label="End date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="notes" label="Notes"><Input /></Form.Item></Col>
          </Row>
          <div style={{ fontWeight: 600, margin: '8px 0 4px' }}>Chemotherapy course (optional)</div>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="course_number" label="Course number"><Input type="number" /></Form.Item></Col>
            <Col span={12}><Form.Item name="regimen" label="Regimen (e.g. FOLFOX)"><Input /></Form.Item></Col>
          </Row>
        </Form>
      </Modal>

      {/* Histology modal */}
      <Modal open={histOpen} title="New histology" onOk={saveHistology} onCancel={() => setHistOpen(false)} confirmLoading={histSaving} destroyOnClose width={720}>
        <Form form={histForm} layout="vertical" className="modal-grid">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="sample_date" label="Sample date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="report_date" label="Report date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="specimen" label="Specimen"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="morphology_code" label="Morphology code (ICD-O-3)"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="grade" label="Grade" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'G1', label: 'G1' }, { value: 'G2', label: 'G2' },
                  { value: 'G3', label: 'G3' }, { value: 'G4', label: 'G4' },
                  { value: 'UNK', label: 'Unknown' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="pathologist" label="Pathologist">
                <Select allowClear options={doctors.map((d) => ({ value: d.id, label: d.full_name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="facility" label="Facility">
            <Select allowClear options={facilities.map((f) => ({ value: f.id, label: f.name }))} />
          </Form.Item>
          <Form.Item name="conclusion" label="Conclusion"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      {/* Diagnostics modal */}
      <Modal open={studyOpen} title="New diagnostic study" onOk={saveStudy} onCancel={() => setStudyOpen(false)} confirmLoading={studySaving} destroyOnClose width={720}>
        <Form form={studyForm} layout="vertical" className="modal-grid">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="study_type" label="Study type" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'ct', label: 'CT' }, { value: 'mri', label: 'MRI' },
                  { value: 'pet', label: 'PET' }, { value: 'us', label: 'Ultrasound' },
                  { value: 'xray', label: 'X-ray' }, { value: 'lab', label: 'Laboratory' },
                  { value: 'biopsy', label: 'Biopsy' }, { value: 'endoscopy', label: 'Endoscopy' },
                  { value: 'other', label: 'Other' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'ordered', label: 'Ordered' }, { value: 'scheduled', label: 'Scheduled' },
                  { value: 'completed', label: 'Completed' }, { value: 'cancelled', label: 'Cancelled' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="ordered_date" label="Ordered date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="performed_date" label="Performed date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="doctor" label="Doctor">
                <Select allowClear options={doctors.map((d) => ({ value: d.id, label: d.full_name }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="facility" label="Facility">
                <Select allowClear options={facilities.map((f) => ({ value: f.id, label: f.name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="result" label="Result"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>

      {/* Hospitalization modal */}
      <Modal open={hospOpen} title="New hospitalization" onOk={saveHosp} onCancel={() => setHospOpen(false)} confirmLoading={hospSaving} destroyOnClose width={720}>
        <Form form={hospForm} layout="vertical" className="modal-grid">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="admission_date" label="Admission date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="discharge_date" label="Discharge date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'planned', label: 'Planned' }, { value: 'admitted', label: 'Admitted' },
                  { value: 'discharged', label: 'Discharged' }, { value: 'cancelled', label: 'Cancelled' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}><Form.Item name="bed_number" label="Bed number"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="department" label="Department">
                <Select allowClear options={departments.map((d) => ({ value: d.id, label: d.name }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="facility" label="Facility">
                <Select allowClear options={facilities.map((f) => ({ value: f.id, label: f.name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="doctor" label="Doctor">
            <Select allowClear options={doctors.map((d) => ({ value: d.id, label: d.full_name }))} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="reason" label="Reason"><Input.TextArea rows={2} /></Form.Item></Col>
            <Col span={12}><Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item></Col>
          </Row>
        </Form>
      </Modal>

      {/* Waiting list modal */}
      <Modal open={waitOpen} title="New waiting list entry" onOk={saveWait} onCancel={() => setWaitOpen(false)} confirmLoading={waitSaving} destroyOnClose>
        <Form form={waitForm} layout="vertical" className="modal-grid">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'low', label: 'Low' }, { value: 'normal', label: 'Normal' },
                  { value: 'high', label: 'High' }, { value: 'urgent', label: 'Urgent' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="requested_date" label="Requested date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'waiting', label: 'Waiting' }, { value: 'scheduled', label: 'Scheduled' },
                  { value: 'admitted', label: 'Admitted' }, { value: 'cancelled', label: 'Cancelled' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="department" label="Department">
                <Select allowClear options={departments.map((d) => ({ value: d.id, label: d.name }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="facility" label="Facility">
            <Select allowClear options={facilities.map((f) => ({ value: f.id, label: f.name }))} />
          </Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}