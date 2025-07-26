import { useEffect, useState } from 'react';
import axios from 'axios';
import { Layout } from '@/components/layout/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHead, TableRow, TableBody, TableCell } from '@/components/ui/table';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

export default function Submissions() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/submissions`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        });
        setSubmissions(res.data);
      } catch (err: any) {
        setError(err.message || 'Error loading submissions');
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>All Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div>Loading submissions...</div>
            ) : error ? (
              <div className="text-destructive">{error}</div>
            ) : submissions.length === 0 ? (
              <div>No submissions found.</div>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead>Verdict</TableHead>
                    <TableHead>Submitted At</TableHead>
                    <TableHead>Language</TableHead>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((sub, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{sub.title || '-'}</TableCell>
                      <TableCell>{sub.difficulty}</TableCell>
                      <TableCell>
                        <span className={
                          sub.verdict === 'Accepted' ? 'text-green-500 font-semibold' :
                          sub.verdict === 'Wrong Answer' ? 'text-red-500 font-semibold' :
                          ''
                        }>
                          {sub.verdict}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(sub.submittedAt).toLocaleString()}</TableCell>
                      <TableCell>{sub.language}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
} 