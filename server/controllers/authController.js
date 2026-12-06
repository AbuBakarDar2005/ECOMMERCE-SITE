import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    addresses: user.addresses,
    prescriptions: user.prescriptions,
    wishlist: user.wishlist,
    homeTryOnKit: user.homeTryOnKit,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({ name, email, password, phone: phone || '' });
    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('wishlist')
      .populate('homeTryOnKit');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id)
      .populate('wishlist')
      .populate('homeTryOnKit');
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    await user.save();
    await user.populate(['wishlist', 'homeTryOnKit']);
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function addPrescription(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    user.prescriptions.push(req.body);
    await user.save();
    res.status(201).json({ prescriptions: user.prescriptions });
  } catch (err) {
    next(err);
  }
}

export async function deletePrescription(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    user.prescriptions = user.prescriptions.filter(
      (rx) => rx._id.toString() !== req.params.rxId
    );
    await user.save();
    res.json({ prescriptions: user.prescriptions });
  } catch (err) {
    next(err);
  }
}

export async function addAddress(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    if (req.body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    user.addresses.push(req.body);
    await user.save();
    res.status(201).json({ addresses: user.addresses });
  } catch (err) {
    next(err);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter(
      (addr) => addr._id.toString() !== req.params.addressId
    );
    await user.save();
    res.json({ addresses: user.addresses });
  } catch (err) {
    next(err);
  }
}

export async function toggleWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    await user.populate('wishlist');
    res.json({ wishlist: user.wishlist });
  } catch (err) {
    next(err);
  }
}

export async function toggleHomeTryOn(req, res, next) {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.homeTryOnKit.some((id) => id.toString() === productId);
    if (exists) {
      user.homeTryOnKit = user.homeTryOnKit.filter((id) => id.toString() !== productId);
    } else {
      if (user.homeTryOnKit.length >= 5) {
        return res.status(400).json({ message: 'Home Try-On kit is limited to 5 frames' });
      }
      user.homeTryOnKit.push(productId);
    }
    await user.save();
    await user.populate('homeTryOnKit');
    res.json({ homeTryOnKit: user.homeTryOnKit });
  } catch (err) {
    next(err);
  }
}
