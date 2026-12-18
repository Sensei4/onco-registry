import { Table, Input, Button, Space, message } from 'antd'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

interface Patient {
  id: number
  last_name: string
  first_name: string
  middle_name?: string
  birth_date: string
  gender: string
  national_id?: string
  tenant: number
  is_deceased: boolean
}

export default function Patients() {
  const [data, setData] = useState<Patient[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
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

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="Search by last name, first name, national id"
          allowClear
          onSearch={(v) => { setPage(1); setSearch(v); load(1, v) }}
          style={{ width: 360 }}
        />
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
        ]}
      />
    </div>
  )
}