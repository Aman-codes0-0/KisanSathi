import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HiMagnifyingGlass } from 'react-icons/hi2';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const url = districtFilter === 'All' ? '/api/v1/admin/users' : `/api/v1/admin/users?district=${districtFilter}`;
    axios
      .get(url)
      .then((res) => setUsers(res.data || []))
      .catch(() => setUsers([]))
      .finally(() => setIsLoading(false));
  }, [districtFilter]);

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.mobile && u.mobile.includes(q)) ||
      (u.district && u.district.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
          Farmers & App Users
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Directory of registered farmers receiving alerts and advisory
        </p>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2 border border-slate-200 w-72">
          <HiMagnifyingGlass className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or mobile..."
            className="bg-transparent text-xs outline-none w-full text-slate-700"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">District:</span>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 outline-none"
          >
            <option value="All">All Districts</option>
            {['Ballia', 'Gorakhpur', 'Varanasi', 'Azamgarh', 'Deoria', 'Jaunpur', 'Mirzapur', 'Ghazipur'].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase font-bold">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Farmer Name</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading farmers...
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-slate-400">{u.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 font-devanagari">
                      {u.name || 'किसान भाई'}
                    </td>
                    <td className="py-3 px-4">+91 {u.mobile}</td>
                    <td className="py-3 px-4 font-medium">{u.district || 'Ballia'}</td>
                    <td className="py-3 px-4 capitalize">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                        {u.language || 'hindi'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Today'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No farmers found matching query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

