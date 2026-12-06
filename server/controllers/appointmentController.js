import Appointment from '../models/Appointment.js';

export async function createAppointment(req, res, next) {
  try {
    const {
      patientName,
      patientEmail,
      patientPhone,
      storeLocation,
      optometrist,
      serviceType,
      date,
      timeSlot,
      notes,
    } = req.body;

    if (!patientName || !patientEmail || !storeLocation || !date || !timeSlot) {
      return res.status(400).json({ message: 'Missing required appointment fields' });
    }

    const conflict = await Appointment.findOne({
      storeLocation,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (conflict) {
      return res.status(409).json({
        message: 'That time slot is already booked at this clinic. Please pick another slot.',
      });
    }

    const appointment = await Appointment.create({
      user: req.user ? req.user._id : null,
      patientName,
      patientEmail,
      patientPhone: patientPhone || '',
      storeLocation,
      optometrist: optometrist || 'Dr. Elena Rostova, OD',
      serviceType: serviceType || 'comprehensive_exam',
      date,
      timeSlot,
      notes: notes || '',
    });

    res.status(201).json({ appointment });
  } catch (err) {
    next(err);
  }
}

export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({
      $or: [{ user: req.user._id }, { patientEmail: req.user.email }],
    }).sort({ date: 1 });
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });

    const isOwner =
      (appt.user && appt.user.toString() === req.user._id.toString()) ||
      appt.patientEmail === req.user.email ||
      req.user.role === 'admin';

    if (!isOwner) {
      return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
    }

    appt.status = 'cancelled';
    await appt.save();
    res.json({ appointment: appt });
  } catch (err) {
    next(err);
  }
}

export async function getAllAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({}).sort({ date: 1, timeSlot: 1 });
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment: appt });
  } catch (err) {
    next(err);
  }
}
