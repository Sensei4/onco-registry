import {
  Button, Card, Select, Space, Table, Tag, message, Modal, Form, DatePicker, Input, Tabs, Popconfirm,
} from 'antd'
import { useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import api from '../api'

interface DrugGroup { id: number; name: string; is_active: boolean }
interface Drug { id: number; name: string; unit: string; group: number; group_name?: string; is_active: boolean }
interface Dispense { id: number; prescription: number; dispense_date: string; dosage: string; quantity: string; note: string }
interface Prescription {
  id: number; patient: number; patient_name?: string; drug: number; drug_name?: string; drug_unit?: string; drug_group?: string;
  start_date: string; regimen: string; is_active: boolean; notes: string; dispenses?: Dispense[]; tenant: number
}
interface Patient { id: number; last_name: string; first_name: string }

export default function Medications() {
  const [tab, setTab] = useState('prescriptions')

  // reference data
  const [groups, setGroups] = useState<DrugGroup[]>([])
  const [drugs, setDrugs] = useState<Drug[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [dispenses, setDispenses] = useState<Dispense[]>([])
  const [loading, setLoading] = useState(false)

  // modals
  const [prescOpen, setPrescOpen] = useState(false)
  const [prescSaving, setPrescSaving] = useState(false)
  const [prescForm] = Form.useForm()

  const [dispOpen, setDispOpen] = useState(false)
  const [dispSaving, setDispSaving] = useState(false)
  const [dispForm] = Form.useForm()
  const [dispPresc, setDispPresc] = useState<Prescription | null>(null)

  const [groupOpen, setGroupOpen] = useState(false)
  const [groupSaving, setGroupSaving] = useState(false)
  const [groupForm] = Form.useForm()
  const [editGroup, setEditGroup] = useState<DrugGroup | null>(null)

  const [drugOpen, setDrugOpen] = useState(false)
  const [drugSaving, setDrugSaving] = useState(false)
  const [drugForm] = Form.useForm()
  const [editDrug, setEditDrug] = useState<Drug | null>(null)
  const [groupFilter, setGroupFilter] = useState<number | undefined>(undefined)

  const loadRefs = async () => {
    const [g, d, p] = await Promise.all([
      api.get('/drug-groups/'),
      api.get('/drugs/', { params: { page_size: 200 } }),
      api.get('/patients/', { params: { page_size: 200 } }),
    ])
    setGroups(g.data.results || g.data)
    setDrugs(d.data.results || d.data)
    setPatients(p.data.results || p.data)
  }

  const loadPrescriptions = async () => {
    setLoading(true)
    try {
      const r = await api.get('/prescriptions/', { params: { page_size: 200 } })
      setPrescriptions(r.data.results || r.data)
    } catch {
      message.error('Failed to load prescriptions')
    } finally {
      setLoading(false)
    }
  }

  const loadDispenses = async () => {
    setLoading(true)
    try {
      const r = await api.get('/dispenses/', { params: { page_size: 200 } })
      setDispenses(r.data.results || r.data)
    } catch {
      message.error('Failed to load dispenses')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadRefs() }, [])
  useEffect(() => {
    if (tab === 'prescriptions') loadPrescriptions()
    else if (tab === 'dispenses') loadDispenses()
  }, [tab])

  // --- Prescription handlers ---
  const openNewPrescription = () => {
    prescForm.resetFields()
    prescForm.setFieldsValue({ start_date: dayjs(), is_active: true })
    setPrescOpen(true)
  }

  const savePrescription = async () => {
    try {
      const values = await prescForm.validateFields()
      setPrescSaving(true)
      await api.post('/prescriptions/', {
        ...values,
        start_date: values.start_date.format('YYYY-MM-DD'),
      })
      message.success('Prescription saved')
      setPrescOpen(false)
      loadPrescriptions()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setPrescSaving(false)
    }
  }

  // --- Dispense handlers ---
  const openNewDispense = (presc?: Prescription) => {
    dispForm.resetFields()
    dispForm.setFieldsValue({
      prescription: presc?.id,
      dispense_date: dayjs(),
      quantity: 1,
    })
    setDispPresc(presc || null)
    setDispOpen(true)
  }

  const saveDispense = async () => {
    try {
      const values = await dispForm.validateFields()
      setDispSaving(true)
      await api.post('/dispenses/', {
        ...values,
        dispense_date: values.dispense_date.format('YYYY-MM-DD'),
      })
      message.success('Dispense saved')
      setDispOpen(false)
      if (tab === 'dispenses') loadDispenses()
      else loadPrescriptions()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setDispSaving(false)
    }
  }

  // --- Drug group handlers ---
  const openGroupModal = (g?: DrugGroup) => {
    setEditGroup(g || null)
    groupForm.resetFields()
    groupForm.setFieldsValue(g ? { name: g.name, is_active: g.is_active } : { is_active: true })
    setGroupOpen(true)
  }

  const saveGroup = async () => {
    try {
      const values = await groupForm.validateFields()
      setGroupSaving(true)
      if (editGroup) {
        await api.patch(`/drug-groups/${editGroup.id}/`, values)
      } else {
        await api.post('/drug-groups/', values)
      }
      message.success('Group saved')
      setGroupOpen(false)
      setEditGroup(null)
      loadRefs()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setGroupSaving(false)
    }
  }

  // --- Drug handlers ---
  const openDrugModal = (d?: Drug) => {
    setEditDrug(d || null)
    drugForm.resetFields()
    drugForm.setFieldsValue(d ? { name: d.name, group: d.group, unit: d.unit, is_active: d.is_active } : { unit: 'mg', is_active: true })
    setDrugOpen(true)
  }

  const saveDrug = async () => {
    try {
      const values = await drugForm.validateFields()
      setDrugSaving(true)
      if (editDrug) {
        await api.patch(`/drugs/${editDrug.id}/`, values)
      } else {
        await api.post('/drugs/', values)
      }
      message.success('Drug saved')
      setDrugOpen(false)
      setEditDrug(null)
      loadRefs()
    } catch (e: any) {
      if (e?.errorFields) return
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setDrugSaving(false)
    }
  }

  const filteredDrugs = useMemo(
    () => (groupFilter ? drugs.filter((d) => d.group === groupFilter) : drugs),
    [drugs, groupFilter],
  )

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Card size="small">
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            { key: 'prescriptions', label: 'Prescriptions' },
            { key: 'dispenses', label: 'Dispenses' },
            { key: 'drugs', label: 'Drugs' },
          ]}
        />
      </Card>

      {tab === 'prescriptions' && (
        <Card size="small">
          <Button type="primary" style={{ marginBottom: 12 }} onClick={openNewPrescription}>
            New prescription
          </Button>
          <Table
            size="small"
            rowKey="id"
            loading={loading}
            dataSource={prescriptions}
            pagination={{ pageSize: 25 }}
            columns={[
              { title: 'Patient', dataIndex: 'patient_name' },
              { title: 'Drug', dataIndex: 'drug_name' },
              { title: 'Group', dataIndex: 'drug_group' },
              { title: 'Start date', dataIndex: 'start_date' },
              { title: 'Regimen', dataIndex: 'regimen', ellipsis: true },
              {
                title: 'Dispenses',
                render: (_, r: Prescription) => (r.dispenses || []).length,
              },
              {
                title: 'Actions',
                render: (_, r: Prescription) => (
                  <Space>
                    <Button size="small" onClick={() => openNewDispense(r)}>+ Dispense</Button>
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      )}

      {tab === 'dispenses' && (
        <Card size="small">
          <Button type="primary" style={{ marginBottom: 12 }} onClick={() => openNewDispense()}>
            New dispense
          </Button>
          <Table
            size="small"
            rowKey="id"
            loading={loading}
            dataSource={dispenses}
            pagination={{ pageSize: 25 }}
            columns={[
              { title: 'Date', dataIndex: 'dispense_date' },
              { title: 'Prescription', dataIndex: 'prescription' },
              { title: 'Dosage', dataIndex: 'dosage' },
              { title: 'Quantity', dataIndex: 'quantity' },
              { title: 'Note', dataIndex: 'note', ellipsis: true },
            ]}
          />
        </Card>
      )}

      {tab === 'drugs' && (
        <Card size="small">
          <Space style={{ marginBottom: 12 }} wrap>
            <Button type="primary" onClick={() => openDrugModal()}>New drug</Button>
            <Button onClick={() => openGroupModal()}>New group</Button>
            <Select
              allowClear
              placeholder="Filter by group"
              style={{ width: 240 }}
              value={groupFilter}
              onChange={setGroupFilter}
              options={groups.map((g) => ({ value: g.id, label: g.name }))}
            />
          </Space>

          <Card size="small" title="Groups" style={{ marginBottom: 12 }}>
            <Table
              size="small"
              rowKey="id"
              dataSource={groups}
              pagination={false}
              columns={[
                { title: 'Group', dataIndex: 'name' },
                { title: 'Active', dataIndex: 'is_active', render: (v) => (v ? 'Yes' : 'No') },
                {
                  title: 'Actions',
                  render: (_, g: DrugGroup) => (
                    <Button size="small" onClick={() => openGroupModal(g)}>Edit</Button>
                  ),
                },
              ]}
            />
          </Card>

          <Card size="small" title="Drugs">
            <Table
              size="small"
              rowKey="id"
              dataSource={filteredDrugs}
              pagination={{ pageSize: 25 }}
              columns={[
                { title: 'Drug', dataIndex: 'name' },
                { title: 'Group', dataIndex: 'group_name' },
                { title: 'Unit', dataIndex: 'unit' },
                { title: 'Active', dataIndex: 'is_active', render: (v) => (v ? 'Yes' : 'No') },
                {
                  title: 'Actions',
                  render: (_, d: Drug) => (
                    <Button size="small" onClick={() => openDrugModal(d)}>Edit</Button>
                  ),
                },
              ]}
            />
          </Card>
        </Card>
      )}

      {/* Prescription modal */}
      <Modal
        open={prescOpen}
        title="New prescription"
        onOk={savePrescription}
        onCancel={() => setPrescOpen(false)}
        confirmLoading={prescSaving}
        destroyOnClose
        width={640}
      >
        <Form form={prescForm} layout="vertical" className="modal-grid">
          <Form.Item name="patient" label="Patient" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={patients.map((p) => ({ value: p.id, label: `${p.last_name} ${p.first_name}` }))}
              placeholder="Select patient"
            />
          </Form.Item>
          <Form.Item name="drug" label="Drug" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={drugs.map((d) => ({ value: d.id, label: `${d.name} (${d.group_name})` }))}
              placeholder="Select drug"
            />
          </Form.Item>
          <Form.Item name="start_date" label="Start date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="regimen" label="Regimen (e.g. 200 mg weekly)">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Dispense modal */}
      <Modal
        open={dispOpen}
        title="New dispense"
        onOk={saveDispense}
        onCancel={() => setDispOpen(false)}
        confirmLoading={dispSaving}
        destroyOnClose
        width={560}
      >
        <Form form={dispForm} layout="vertical" className="modal-grid">
          <Form.Item name="prescription" label="Prescription" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={prescriptions.map((p) => ({
                value: p.id,
                label: `${p.patient_name} — ${p.drug_name} (${p.start_date})`,
              }))}
              placeholder="Select prescription"
            />
          </Form.Item>
          <Form.Item name="dispense_date" label="Dispense date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="dosage" label="Dosage (e.g. 200 mg, 1 tablet)">
            <Input />
          </Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
            <Input type="number" step="0.01" />
          </Form.Item>
          <Form.Item name="note" label="Note">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Group modal */}
      <Modal
        open={groupOpen}
        title={editGroup ? 'Edit group' : 'New group'}
        onOk={saveGroup}
        onCancel={() => { setGroupOpen(false); setEditGroup(null) }}
        confirmLoading={groupSaving}
        destroyOnClose
      >
        <Form form={groupForm} layout="vertical" className="modal-grid">
          <Form.Item name="name" label="Group name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      {/* Drug modal */}
      <Modal
        open={drugOpen}
        title={editDrug ? 'Edit drug' : 'New drug'}
        onOk={saveDrug}
        onCancel={() => { setDrugOpen(false); setEditDrug(null) }}
        confirmLoading={drugSaving}
        destroyOnClose
      >
        <Form form={drugForm} layout="vertical" className="modal-grid">
          <Form.Item name="name" label="Drug name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="group" label="Group" rules={[{ required: true }]}>
            <Select options={groups.map((g) => ({ value: g.id, label: g.name }))} />
          </Form.Item>
          <Form.Item name="unit" label="Unit" rules={[{ required: true }]}>
            <Input placeholder="mg / tablet / ampoule" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}