import { Button, Card, Col, Row, Space, Statistic, Table, Tag, message } from 'antd'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Reports() {
  const nav = useNavigate()
  const [registry, setRegistry] = useState<any>(null)
  const [byStage, setByStage] = useState<any[]>([])
  const [treatments, setTreatments] = useState<any>(null)
  const [hospitalization, setHospitalization] = useState<any>(null)
  const [histology, setHistology] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [r, s, t, h, hy] = await Promise.all([
          api.get('/reports/registry-summary/'),
          api.get('/reports/diagnoses-by-stage/'),
          api.get('/reports/treatments-summary/'),
          api.get('/reports/hospitalization-summary/'),
          api.get('/reports/histology-summary/'),
        ])
        setRegistry(r.data)
        setByStage(s.data.by_stage || [])
        setTreatments(t.data)
        setHospitalization(h.data)
        setHistology(hy.data)
      } catch (e: any) {
        if (e.response?.status === 401) nav('/login')
        else message.error('Failed to load reports')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const download = async (path: string, filename: string) => {
    try {
      const resp = await api.get(path, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([resp.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      message.error('Download failed')
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Button onClick={() => nav('/patients')}>Back to patients</Button>
        <Button type="primary" onClick={() => download('/reports/registry-summary.xlsx', 'registry_summary.xlsx')}>
          Download XLSX
        </Button>
        <Button type="primary" onClick={() => download('/reports/registry-summary.pdf', 'registry_summary.pdf')}>
          Download PDF
        </Button>
      </Space>

      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic title="Total patients" value={registry?.total_patients ?? 0} loading={loading} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Deceased" value={registry?.deceased ?? 0} loading={loading} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Treatments" value={treatments?.total ?? 0} loading={loading} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Histology reports" value={(histology?.by_grade || []).reduce((a: number, b: any) => a + b.count, 0)} loading={loading} />
          </Card>
        </Col>
      </Row>

      <Card title="Diagnoses by stage" style={{ marginTop: 16 }}>
        <Table
          rowKey="stage"
          loading={loading}
          dataSource={byStage}
          pagination={false}
          columns={[
            { title: 'Stage', dataIndex: 'stage', render: (v) => <Tag>{v}</Tag> },
            { title: 'Count', dataIndex: 'count' },
          ]}
        />
      </Card>

      <Card title="Treatments by type" style={{ marginTop: 16 }}>
        <Table
          rowKey="treatment_type"
          loading={loading}
          dataSource={treatments?.by_type || []}
          pagination={false}
          columns={[
            { title: 'Type', dataIndex: 'treatment_type' },
            { title: 'Count', dataIndex: 'count' },
          ]}
        />
      </Card>

      <Card title="Hospitalizations" style={{ marginTop: 16 }}>
        <Table
          rowKey="status"
          loading={loading}
          dataSource={hospitalization?.hospitalizations || []}
          pagination={false}
          columns={[
            { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
            { title: 'Count', dataIndex: 'count' },
          ]}
        />
      </Card>

      <Card title="Waiting list" style={{ marginTop: 16 }}>
        <Table
          rowKey={(r: any) => `${r.status}-${r.priority}`}
          loading={loading}
          dataSource={hospitalization?.waiting_list || []}
          pagination={false}
          columns={[
            { title: 'Status', dataIndex: 'status' },
            { title: 'Priority', dataIndex: 'priority', render: (v) => <Tag>{v}</Tag> },
            { title: 'Count', dataIndex: 'count' },
          ]}
        />
      </Card>

      <Card title="Histology by grade" style={{ marginTop: 16 }}>
        <Table
          rowKey="grade"
          loading={loading}
          dataSource={histology?.by_grade || []}
          pagination={false}
          columns={[
            { title: 'Grade', dataIndex: 'grade', render: (v) => <Tag>{v}</Tag> },
            { title: 'Count', dataIndex: 'count' },
          ]}
        />
      </Card>
    </div>
  )
}