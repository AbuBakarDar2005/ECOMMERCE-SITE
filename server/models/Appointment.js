import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    patientName: { type: String, required: true, trim: true },
    patientEmail: { type: String, required: true, trim: true },
    patientPhone: { type: String, required: true, trim: true },
    storeLocation: { type: String, required: true },
    optometrist: { type: String, required: true },
    serviceType: {
      type: String,
      enum: ['comprehensive_exam', 'contact_lens_fitting', 'frame_styling', 'prescription_check'],
      default: 'comprehensive_exam',
    },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['confirmed', 'completed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
