'use client';
import { useState, useEffect } from 'react';

export default function UsersPage() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', roleId: '' });
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    setRoles(await (await fetch('/api/administration/roles')).json());
    setUsers(await (await fetch('/api/administration/users')).json());
  };
  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/administration/users', { method: 'POST', body: JSON.stringify(formData) });
    if (res.ok) {
      setMessage('✅ User created successfully!');
      setFormData({ name: '', email: '', password: '', roleId: '' });
      fetchData();
    } else {
      setMessage('❌ Error creating user.');
    }
  };

  return (
    <div className="space-y-6 text-left" dir="ltr">
      <h1 className="text-2xl font-bold text-slate-800">Manage Users <span className="text-lg text-slate-500">(صارفین / سٹاف)</span></h1>
      
      {message && <div className="p-4 bg-white border font-semibold text-sm">{message}</div>}

      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <input required placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="p-2 border rounded-lg text-sm" />
          <input required type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="p-2 border rounded-lg text-sm" />
          <input required type="password" placeholder="Password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="p-2 border rounded-lg text-sm" />
          <select required value={formData.roleId} onChange={e => setFormData({...formData, roleId: e.target.value})} className="p-2 border rounded-lg text-sm bg-white">
            <option value="">-- Select Role --</option>
            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Create User</button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <h2 className="font-bold p-4 border-b bg-slate-50">Registered Users</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100/50"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="p-3 font-semibold">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3"><span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs">{u.role?.name}</span></td>
                <td className="p-3"><span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs">Active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}