import { useState } from 'react';
import { Calendar, MapPin, CheckCircle2, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../api/client';

const CLINICS = [
  { name: 'San Francisco — Union Square Flagship', doctor: 'Dr. Elena Rostova, OD' },
  { name: 'New York — SoHo Optical Studio', doctor: 'Dr. Julian Park, OD' },
  { name: 'Chicago — Fulton Market Loft', doctor: 'Dr. Nadia Patel, OD' },
  { name: 'Austin — South Congress Boutique', doctor: 'Dr. Liam Vance, OD' },
];

const SLOTS = ['09:30 AM', '10:30 AM', '11:30 AM', '01:30 PM', '03:00 PM', '04:30 PM'];

export function EyeExamPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [storeLocation, setStoreLocation] = useState(CLINICS[0].name);
  const [serviceType, setServiceType] = useState('comprehensive_exam');
  const [date, setDate] = useState('2026-12-22');
  const [timeSlot, setTimeSlot] = useState('10:30 AM');
  const [patientName, setPatientName] = useState(user?.name || '');
  const [patientEmail, setPatientEmail] = useState(user?.email || '');
  const [patientPhone, setPatientPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);

  const selectedClinic = CLINICS.find((c) => c.name === storeLocation) || CLINICS[0];

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patientName,
          patientEmail,
          patientPhone,
          storeLocation,
          optometrist: selectedClinic.doctor,
          serviceType,
          date,
          timeSlot,
          notes,
        }),
      });
      setBooked(res.appointment);
      addToast('Eye exam appointment confirmed!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (booked) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-hairline p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#2C4A3E] mx-auto" />
          <h1 className="font-serif text-3xl font-semibold">Appointment Confirmed</h1>
          <p className="text-sm text-muted">
            We look forward to seeing <strong>{booked.patientName}</strong> at{' '}
            <strong>{booked.storeLocation}</strong> with <strong>{booked.optometrist}</strong>.
          </p>
          <div className="bg-[#FAF8F5] p-4 rounded-xl border border-hairline text-xs space-y-1">
            <p><strong>Date:</strong> {booked.date} at {booked.timeSlot}</p>
            <p className="capitalize"><strong>Service:</strong> {booked.serviceType.replace(/_/g, ' ')}</p>
          </div>
          <button
            onClick={() => setBooked(null)}
            className="px-6 py-2.5 rounded-full bg-[#1A1917] text-white text-sm font-semibold"
          >
            Book Another Visit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10 space-y-2">
        <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold flex items-center gap-1.5">
          <Stethoscope className="w-4 h-4" /> Clinical Optometry
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold">Book an In-Store Eye Exam</h1>
        <p className="text-sm text-muted">
          Comprehensive digital refraction, retinal imaging, contact lens fittings, and custom PD measurement synced straight to your Lumen account.
        </p>
      </div>

      <form onSubmit={handleBook} className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-7 bg-white p-6 rounded-2xl border border-hairline space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              1. Optical Studio Location
            </label>
            <div className="space-y-2">
              {CLINICS.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setStoreLocation(c.name)}
                  className={`w-full text-left p-3.5 rounded-xl border-2 transition flex items-center justify-between ${
                    storeLocation === c.name ? 'border-[#2C4A3E] bg-[#FAF8F5]' : 'border-hairline'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#2C4A3E]" /> {c.name}
                    </p>
                    <p className="text-xs text-muted mt-0.5">{c.doctor}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                2. Exam Service
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full border border-hairline rounded-xl px-3 py-2.5 text-sm bg-[#FAF8F5]"
              >
                <option value="comprehensive_exam">Comprehensive Eye Exam ($85)</option>
                <option value="contact_lens_fitting">Contact Lens Exam & Fitting ($115)</option>
                <option value="prescription_check">Rx & PD Renewal ($45)</option>
                <option value="frame_styling">Private Frame Styling (Free)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                3. Preferred Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-hairline rounded-xl px-3 py-2.5 text-sm bg-[#FAF8F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              4. Time Slot
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SLOTS.map((slot) => (
                <button
                  type="button"
                  key={slot}
                  onClick={() => setTimeSlot(slot)}
                  className={`py-2 rounded-xl text-xs font-semibold border ${
                    timeSlot === slot
                      ? 'bg-[#1A1917] text-white border-[#1A1917]'
                      : 'bg-[#FAF8F5] text-ink border-hairline'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-5 bg-white p-6 rounded-2xl border border-hairline space-y-4 self-start">
          <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#2C4A3E]" /> Patient Details
          </h2>
          <div className="space-y-3 text-sm">
            <input
              required
              placeholder="Patient Full Name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
            />
            <input
              required
              type="email"
              placeholder="Email Address"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
            />
            <input
              required
              placeholder="Phone Number"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
            />
            <textarea
              rows={3}
              placeholder="Vision notes, current glasses or contact brand..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f] transition"
          >
            {submitting ? 'Booking...' : 'Confirm Eye Exam Appointment'}
          </button>
        </div>
      </form>
    </div>
  );
}
