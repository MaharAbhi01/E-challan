import React, { useState } from 'react';
import api from '../../services/api';

export default function PayFineQuick() {
	const [fineId, setFineId] = useState('');
	const [msg, setMsg] = useState('');
	const pay = async () => {
		try { await api.post('/driver/pay', { fine_id: Number(fineId), method: 'Online' }); setMsg('Payment success'); }
		catch (e) { setMsg(e?.response?.data?.message || 'Failed'); }
	};
	return (
		<div className="card bg-base-100 shadow p-4">
			<div className="flex gap-2">
				<input className="input input-bordered" placeholder="Fine ID" value={fineId} onChange={e=>setFineId(e.target.value)} />
				<button className="btn btn-primary" onClick={pay}>Pay</button>
			</div>
			{msg && <div className="alert mt-2">{msg}</div>}
		</div>
	);
}