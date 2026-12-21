import {
  Table, Input, Button, Space, message, Modal, Form, DatePicker, Select,
} from 'antd'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import api from '../api'

interface Patient {
  id: number
  last_name: string
  first_name: string
  middle_name?: string
  birth_date: string
  gender: string
  national_id?: string
  insurance_number?: string
  phone?: string
  email?: string
  address?: string
  tenant: number
  is_deceased: boolean
}

export default function Patients() {
  const [data, setData] = useState<Patient[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Patient | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  const nav = useNavigate()

  const load = async (p = page, q = search) => {
    setLoading(true)
    try {
      const resp = await api.get('/patients/', { params: { page: p, search: q } })
      setData(resp.data.results)
      setTotal(resp.data.count)
    } catch (e: any) {
      if (e.response?.status === 401) nav('/login')
      else message.error('Failed to load patients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(page, search) }, [page])

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    nav('/login')
  }

  const openNew = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ gender: 'M' })
    setOpen(true)
  }

  const openEdit = (p: Patient) => {
    setEditing(p)
    form.setFieldsValue({
      ...p,
      birth_date: p.birth_date ? dayjs(p.birth_date) : undefined,
    })
    setOpen(true)
  }

  const onSave = async () => {
    try {
      const values = await form.validateFields()
      setSaving(true)
      const payload: any = {
        ...values,
        birth_date: values.birth_date.format('YYYY-MM-DD'),
        tenant: editing?.tenant ?? 1,
      }
      if (editing) {
        await api.patch(`/patients/${editing.id}/`, payload)
      } else {
        await api.post('/patients/', payload)
      }
      message.success('Saved')
      setOpen(false)
      setEditing(null)
      form.resetFields()
      load(page, search)
    } catch (e: any) {
      if (e?.errorFields) return // validation error, AntD already shows it
      message.error(JSON.stringify(e.response?.data || 'Save failed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="Search by last name, first name, national id"
          allowClear
          onSearch={(v) => { setPage(1); setSearch(v); load(1, v) }}
          style={{ width: 360 }}
        />
        <Button type="primary" onClick={openNew}>New patient</Button>
        <Button onClick={() => nav('/reports')}>Reports</Button>
        <Button onClick={logout}>Log out</Button>
      </Space>

      <Table<Patient>
        rowKey="id"
        loading={loading}
        dataSource={data}
        pagination={{
          current: page,
          pageSize: 25,
          total,
          onChange: (p) => setPage(p),
        }}
        columns={[
          {
            title: 'Last name',
            dataIndex: 'last_name',
            render: (v, row) => <a onClick={() => nav(`/patients/${row.id}`)}>{v}</a>,
          },
          { title: 'First name', dataIndex: 'first_name' },
          { title: 'Middle name', dataIndex: 'middle_name' },
          { title: 'Birth date', dataIndex: 'birth_date' },
          { title: 'Gender', dataIndex: 'gender' },
          { title: 'National ID', dataIndex: 'national_id' },
          { title: 'Deceased', dataIndex: 'is_deceased', render: (v) => (v ? 'Yes' : 'No') },
          {
            title: '',
            key: 'actions',
            render: (_, row) => <a onClick={() => openEdit(row)}>Edit</a>,
          },
        ]}
      />

      <Modal
        open={open}
        title={editing ? 'Edit patient' : 'New patient'}
        onOk={onSave}
        onCancel={() => { setOpen(false); setEditing(null) }}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={form} layout="vertical" initialValues={{ gender: 'M' }}>
          <Form.Item name="last_name" label="Last name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="first_name" label="First name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="middle_name" label="Middle name">
            <Input />
          </Form.Item>
          <Form.Item name="birth_date" label="Birth date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
            <Select options={[
              { value: 'M', label: 'Male' },
              { value: 'F', label: 'Female' },
              { value: 'O', label: 'Other' },
            ]} />
          </Form.Item>
          <Form.Item name="national_id" label="National ID"><Input /></Form.Item>
          <Form.Item name="insurance_number" label="Insurance number"><Input /></Form.Item>
          <Form.Item name="phone" label="Phone"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="address" label="Address"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}