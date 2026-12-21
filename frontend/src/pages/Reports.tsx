import { Button, Card, Col, Row, Space, Statistic, Table, Tag, message } from 'antd'
import { useEffect, useState } from 'react'
import api from '../api'

export default function Reports() {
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
      } catch {
        message.error('Failed to load reports')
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

  const compactTable = { size: 'small' as const, pagination: false as const }

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Space>
        <Button type="primary" onClick={() => download('/reports/registry-summary.xlsx', 'registry_summary.xlsx')}>
          Download XLSX
        </Button>
        <Button type="primary" onClick={() => download('/reports/registry-summary.pdf', 'registry_summary.pdf')}>
          Download PDF
        </Button>
      </Space>

      <Row gutter={12}>
        <Col flex="1"><Card size="small"><Statistic title="Total patients" value={registry?.total_patients ?? 0} loading={loading} /></Card></Col>
        <Col flex="1"><Card size="small"><Statistic title="Deceased" value={registry?.deceased ?? 0} loading={loading} /></Card></Col>
        <Col flex="1"><Card size="small"><Statistic title="Treatments" value={treatments?.total ?? 0} loading={loading} /></Card></Col>
        <Col flex="1"><Card size="small"><Statistic title="Histology reports" value={(histology?.by_grade || []).reduce((a: number, b: any) => a + b.count, 0)} loading={loading} /></Card></Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Card size="small" title="Diagnoses by stage">
            <Table {...compactTable} rowKey="stage" loading={loading} dataSource={byStage} columns={[
              { title: 'Stage', dataIndex: 'stage', render: (v) => <Tag>{v}</Tag> },
              { title: 'Count', dataIndex: 'count', width: 80 },
            ]} />
          </Card>
        </Col>
        <Col span={12}>
          <Card size="small" title="Treatments by type">
            <Table {...compactTable} rowKey="treatment_type" loading={loading} dataSource={treatments?.by_type || []} columns={[
              { title: 'Type', dataIndex: 'treatment_type' },
              { title: 'Count', dataIndex: 'count', width: 80 },
            ]} />
          </Card>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Card size="small" title="Hospitalizations">
            <Table {...compactTable} rowKey="status" loading={loading} dataSource={hospitalization?.hospitalizations || []} columns={[
              { title: 'Status', dataIndex: 'status', render: (v) => <Tag>{v}</Tag> },
              { title: 'Count', dataIndex: 'count', width: 80 },
            ]} />
          </Card>
        </Col>
        <Col span={12}>
          <Card size="small" title="Waiting list">
            <Table {...compactTable} rowKey={(r: any) => `${r.status}-${r.priority}`} loading={loading} dataSource={hospitalization?.waiting_list || []} columns={[
              { title: 'Status', dataIndex: 'status' },
              { title: 'Priority', dataIndex: 'priority', render: (v) => <Tag>{v}</Tag> },
              { title: 'Count', dataIndex: 'count', width: 80 },
            ]} />
          </Card>
        </Col>
      </Row>

      <Card size="small" title="Histology by grade">
        <Table {...compactTable} rowKey="grade" loading={loading} dataSource={histology?.by_grade || []} columns={[
          { title: 'Grade', dataIndex: 'grade', render: (v) => <Tag>{v}</Tag> },
          { title: 'Count', dataIndex: 'count', width: 80 },
        ]} />
      </Card>
    </Space>
  )
}