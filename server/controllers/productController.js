import Product from '../models/Product.js';

export async function listProducts(req, res, next) {
  try {
    const {
      category,
      frameShape,
      material,
      frameWidth,
      gender,
      faceShape,
      rxEligible,
      polarized,
      blueLightReady,
      homeTryOnEligible,
      featured,
      bestseller,
      minPrice,
      maxPrice,
      search,
      sort = 'featured',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {};

    if (category && category !== 'all') {
      filter.category = { $in: category.split(',') };
    }
    if (frameShape && frameShape !== 'all') {
      filter.frameShape = { $in: frameShape.split(',') };
    }
    if (material && material !== 'all') {
      filter.material = { $in: material.split(',') };
    }
    if (frameWidth && frameWidth !== 'all') {
      filter.frameWidth = { $in: frameWidth.split(',') };
    }
    if (gender && gender !== 'all') {
      filter.gender = { $in: gender.split(',') };
    }
    if (faceShape && faceShape !== 'all') {
      filter.faceShapes = faceShape;
    }
    if (rxEligible === 'true') filter.rxEligible = true;
    if (polarized === 'true') filter.polarized = true;
    if (blueLightReady === 'true') filter.blueLightReady = true;
    if (homeTryOnEligible === 'true') filter.homeTryOnEligible = true;
    if (featured === 'true') filter.featured = true;
    if (bestseller === 'true') filter.isBestseller = true;

    if (minPrice || maxPrice) {
      filter.basePrice = {};
      if (minPrice) filter.basePrice.$gte = Number(minPrice);
      if (maxPrice) filter.basePrice.$lte = Number(maxPrice);
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { description: regex },
        { category: regex },
        { frameShape: regex },
        { material: regex },
      ];
    }

    const sortMap = {
      featured: { featured: -1, isBestseller: -1, createdAt: -1 },
      price_asc: { basePrice: 1 },
      price_desc: { basePrice: -1 },
      rating: { ratingAverage: -1, ratingCount: -1 },
      newest: { isNewArrival: -1, createdAt: -1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[sort] || sortMap.featured)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    const product = isObjectId
      ? await Product.findById(idOrSlug)
      : await Product.findOne({ slug: idOrSlug.toLowerCase() });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const related = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
    }).limit(4);

    res.json({ product, related });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.name) {
      payload.slug = payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    const product = await Product.create(payload);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}
