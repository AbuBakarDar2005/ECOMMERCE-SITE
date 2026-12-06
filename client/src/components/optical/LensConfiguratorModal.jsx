import { useState, useMemo } from 'react';
import { X, Check, ShieldCheck, Sparkles, Upload, Eye, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const RX_TYPES = [
  {
    id: 'single_vision',
    title: 'Single Vision',
    desc: 'Corrects one field of vision: distance, everyday clarity, or dedicated reading.',
    price: 0,
  },
  {
    id: 'progressive',
    title: 'Progressive (No-Line Multifocal)',
    desc: 'Seamless transition from distance to intermediate screen and near reading.',
    price: 115,
  },
  {
    id: 'reading',
    title: 'Reading Lenses',
    desc: 'Magnified near-vision optical lenses (+1.00 to +3.00) or custom near Rx.',
    price: 0,
  },
  {
    id: 'non_rx',
    title: 'Non-Prescription',
    desc: 'Zero-power fashion, blue-light screen shield, or polarized sun lenses.',
    price: 0,
  },
];

const LENS_INDEXES = [
  {
    id: '1.50 Standard',
    label: '1.50 CR-39 Optical Standard',
    desc: 'Best for mild prescriptions (SPH between -2.00 and +2.00). Includes scratch & UV400.',
    price: 0,
    maxSph: 2.25,
  },
  {
    id: '1.56 Thin',
    label: '1.56 Mid-Index Thin',
    desc: '15% thinner and lighter than standard optical lenses.',
    price: 20,
    maxSph: 3.5,
  },
  {
    id: '1.61 High-Index Thin',
    label: '1.61 High-Index Thin',
    desc: '25% thinner profile with higher clarity. Ideal for SPH ±2.50 to ±4.50.',
    price: 45,
    maxSph: 5.0,
  },
  {
    id: '1.67 Ultra-Thin',
    label: '1.67 Ultra-Thin Aspheric',
    desc: '35% thinner edges to eliminate magnification/minification for strong Rx.',
    price: 85,
    maxSph: 7.0,
  },
  {
    id: '1.74 Super-Thin',
    label: '1.74 Super-Thin Precision',
    desc: 'Our slimmest Japanese high-index optical material for SPH above ±6.00.',
    price: 135,
    maxSph: 12.0,
  },
];

const COATINGS = [
  {
    id: 'blue_light',
    name: 'Blue-Light Defense Filter',
    desc: 'Filters 42% HEV screen light without yellow cast.',
    price: 25,
  },
  {
    id: 'photochromic',
    name: 'Photochromic Light-Adaptive',
    desc: 'Clear indoors, darkens rapidly to sunglasses outdoors.',
    price: 75,
  },
  {
    id: 'polarized_sun',
    name: 'Polarized Prescription Sun Tint',
    desc: 'Eliminates road & water glare with UV400 protection.',
    price: 65,
  },
  {
    id: 'hydrophobic',
    name: 'Oleophobic & Anti-Fog Pro Coat',
    desc: 'Repels water droplets, smudges, and steam.',
    price: 20,
  },
];

const SPH_OPTIONS = [];
for (let v = -10.0; v <= 8.0; v += 0.25) {
  SPH_OPTIONS.push(Number(v.toFixed(2)));
}

const CYL_OPTIONS = [];
for (let v = -4.0; v <= 4.0; v += 0.25) {
  CYL_OPTIONS.push(Number(v.toFixed(2)));
}

export function LensConfiguratorModal({ isOpen, onClose, product, variant, onConfirm }) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);

  const [rxType, setRxType] = useState(
    product.category === 'reading'
      ? 'reading'
      : product.category === 'blue-light'
      ? 'non_rx'
      : 'single_vision'
  );
  const [rxSource, setRxSource] = useState('manual');
  const [selectedSavedRxId, setSelectedSavedRxId] = useState(
    user?.prescriptions?.[0]?._id || ''
  );

  const [od, setOd] = useState({ sph: -1.5, cyl: -0.5, axis: 90, add: 0 });
  const [os, setOs] = useState({ sph: -1.25, cyl: -0.25, axis: 85, add: 0 });
  const [pd, setPd] = useState(62);
  const [doctorName, setDoctorName] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rxNotes, setRxNotes] = useState('');

  const [lensIndex, setLensIndex] = useState('1.50 Standard');
  const [selectedCoatings, setSelectedCoatings] = useState(
    product.category === 'blue-light'
      ? ['blue_light']
      : product.category === 'sunglasses'
      ? ['polarized_sun']
      : []
  );
  const [tintOption, setTintOption] = useState(
    product.category === 'sunglasses' ? 'Smoke Grey Polarized' : 'Clear'
  );

  const needsRxInput = rxType !== 'non_rx';

  const activeSphMagnitude = useMemo(() => {
    if (!needsRxInput) return 0;
    if (rxSource === 'saved' && selectedSavedRxId) {
      const saved = user?.prescriptions?.find((p) => p._id === selectedSavedRxId);
      if (saved) {
        return Math.max(Math.abs(saved.od?.sph || 0), Math.abs(saved.os?.sph || 0));
      }
    }
    return Math.max(Math.abs(od.sph || 0), Math.abs(os.sph || 0));
  }, [needsRxInput, rxSource, selectedSavedRxId, user, od.sph, os.sph]);

  const recommendedIndexId = useMemo(() => {
    if (activeSphMagnitude >= 6.0) return '1.74 Super-Thin';
    if (activeSphMagnitude >= 4.25) return '1.67 Ultra-Thin';
    if (activeSphMagnitude >= 2.25) return '1.61 High-Index Thin';
    return '1.50 Standard';
  }, [activeSphMagnitude]);

  if (!isOpen) return null;

  const framePrice = product.basePrice + (variant?.priceAdjustment || 0);
  const rxTypeObj = RX_TYPES.find((r) => r.id === rxType) || RX_TYPES[0];
  const lensIndexObj = LENS_INDEXES.find((l) => l.id === lensIndex) || LENS_INDEXES[0];
  const lensPackagePrice = rxTypeObj.price + lensIndexObj.price;

  const chosenCoatings = COATINGS.filter((c) => selectedCoatings.includes(c.id));
  const coatingsTotal = chosenCoatings.reduce((s, c) => s + c.price, 0);
  const grandTotal = framePrice + lensPackagePrice + coatingsTotal;

  const toggleCoating = (id) => {
    setSelectedCoatings((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    let prescriptionSnapshot = null;
    if (needsRxInput) {
      if (rxSource === 'saved' && selectedSavedRxId) {
        const saved = user?.prescriptions?.find((p) => p._id === selectedSavedRxId);
        if (saved) {
          prescriptionSnapshot = {
            od: saved.od,
            os: saved.os,
            pd: saved.pd,
            doctorName: saved.doctorName,
            notes: saved.notes,
          };
        }
      } else if (rxSource === 'manual') {
        prescriptionSnapshot = {
          od,
          os,
          pd,
          doctorName,
          notes: rxNotes,
        };
      } else if (rxSource === 'upload') {
        prescriptionSnapshot = {
          uploadedFileName: uploadedFileName || 'prescription-scan.pdf',
          pd,
          notes: rxNotes,
        };
      } else {
        prescriptionSnapshot = { notes: 'Customer will email Rx after checkout' };
      }
    }

    onConfirm({
      rxType,
      rxSource: needsRxInput ? rxSource : 'none',
      prescriptionSnapshot,
      lensIndex,
      lensPackagePrice,
      coatings: chosenCoatings.map((c) => ({ id: c.id, name: c.name, price: c.price })),
      tintOption,
    });
    onClose();
  };

  const totalSteps = needsRxInput ? 4 : 3;
  const displayStep = !needsRxInput && step > 2 ? step - 1 : step;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-[#FAF8F5] rounded-2xl border border-hairline shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-hairline flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold">
              Optical Lab Configurator · Step {displayStep} of {totalSteps}
            </p>
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {product.name} — {variant?.colorName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-100 text-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Step 1: Rx Type */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-serif text-2xl font-semibold">1. Select Your Vision Type</h3>
              <div className="grid sm:grid-cols-2 gap-3.5">
                {RX_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setRxType(type.id)}
                    className={`text-left p-4 rounded-xl border-2 transition ${
                      rxType === type.id
                        ? 'border-[#2C4A3E] bg-white shadow-sm'
                        : 'border-hairline bg-white/70 hover:border-stone-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-ink">{type.title}</span>
                      <span className="text-xs font-semibold text-[#2C4A3E]">
                        {type.price === 0 ? 'Included' : `+$${type.price}`}
                      </span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{type.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Prescription Entry */}
          {step === 2 && needsRxInput && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-2xl font-semibold">2. Enter Your Prescription</h3>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#2C4A3E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified by Licensed Optician
                </span>
              </div>

              {/* Source Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'manual', label: 'Enter Manually' },
                  { id: 'saved', label: `Saved Rx (${user?.prescriptions?.length || 0})` },
                  { id: 'upload', label: 'Upload Rx File' },
                  { id: 'send_later', label: 'Send Later' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setRxSource(tab.id)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition ${
                      rxSource === tab.id
                        ? 'bg-[#1A1917] text-white border-[#1A1917]'
                        : 'bg-white text-ink border-hairline hover:border-stone-400'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {rxSource === 'saved' && (
                <div className="space-y-3">
                  {!user ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
                      Please sign in to access saved prescriptions, or enter your Rx manually above.
                    </div>
                  ) : user.prescriptions?.length === 0 ? (
                    <div className="p-4 rounded-xl bg-white border border-hairline text-sm text-muted">
                      No saved prescriptions in your account yet. Enter manually or save one in your Account dashboard.
                    </div>
                  ) : (
                    user.prescriptions.map((rx) => (
                      <label
                        key={rx._id}
                        className={`block p-4 rounded-xl border-2 cursor-pointer transition ${
                          selectedSavedRxId === rx._id
                            ? 'border-[#2C4A3E] bg-white'
                            : 'border-hairline bg-white/70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="savedRx"
                              checked={selectedSavedRxId === rx._id}
                              onChange={() => setSelectedSavedRxId(rx._id)}
                              className="accent-[#2C4A3E]"
                            />
                            <span className="font-semibold text-sm">{rx.label}</span>
                          </div>
                          <span className="text-xs text-muted">{rx.doctorName}</span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted bg-[#FAF8F5] p-2.5 rounded-lg">
                          <div>OD (Right): SPH {rx.od.sph} / CYL {rx.od.cyl} / Axis {rx.od.axis}</div>
                          <div>OS (Left): SPH {rx.os.sph} / CYL {rx.os.cyl} / Axis {rx.os.axis}</div>
                          <div>PD: {rx.pd} mm</div>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              )}

              {rxSource === 'manual' && (
                <div className="bg-white p-4 rounded-xl border border-hairline space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-muted border-b border-hairline">
                          <th className="py-2 pr-2">Eye</th>
                          <th className="py-2 px-2">Sphere (SPH)</th>
                          <th className="py-2 px-2">Cylinder (CYL)</th>
                          <th className="py-2 px-2">Axis (1–180)</th>
                          {rxType === 'progressive' && <th className="py-2 px-2">ADD Power</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline">
                        {[
                          { label: 'OD (Right)', state: od, setter: setOd },
                          { label: 'OS (Left)', state: os, setter: setOs },
                        ].map((row) => (
                          <tr key={row.label}>
                            <td className="py-3 pr-2 font-semibold text-ink">{row.label}</td>
                            <td className="py-2 px-2">
                              <select
                                value={row.state.sph}
                                onChange={(e) =>
                                  row.setter({ ...row.state, sph: Number(e.target.value) })
                                }
                                className="w-full border border-hairline rounded-lg px-2 py-1.5 bg-[#FAF8F5]"
                              >
                                {SPH_OPTIONS.map((v) => (
                                  <option key={v} value={v}>
                                    {v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2 px-2">
                              <select
                                value={row.state.cyl}
                                onChange={(e) =>
                                  row.setter({ ...row.state, cyl: Number(e.target.value) })
                                }
                                className="w-full border border-hairline rounded-lg px-2 py-1.5 bg-[#FAF8F5]"
                              >
                                {CYL_OPTIONS.map((v) => (
                                  <option key={v} value={v}>
                                    {v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2)}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2 px-2">
                              <input
                                type="number"
                                min="0"
                                max="180"
                                value={row.state.axis}
                                onChange={(e) =>
                                  row.setter({ ...row.state, axis: Number(e.target.value) })
                                }
                                className="w-20 border border-hairline rounded-lg px-2 py-1.5 bg-[#FAF8F5]"
                              />
                            </td>
                            {rxType === 'progressive' && (
                              <td className="py-2 px-2">
                                <select
                                  value={row.state.add}
                                  onChange={(e) =>
                                    row.setter({ ...row.state, add: Number(e.target.value) })
                                  }
                                  className="w-full border border-hairline rounded-lg px-2 py-1.5 bg-[#FAF8F5]"
                                >
                                  {[0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0].map(
                                    (v) => (
                                      <option key={v} value={v}>
                                        +{v.toFixed(2)}
                                      </option>
                                    )
                                  )}
                                </select>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Pupillary Distance (PD in mm)
                      </label>
                      <select
                        value={pd}
                        onChange={(e) => setPd(Number(e.target.value))}
                        className="w-full border border-hairline rounded-lg px-3 py-2 text-sm bg-[#FAF8F5]"
                      >
                        {Array.from({ length: 25 }, (_, i) => 52 + i).map((val) => (
                          <option key={val} value={val}>
                            {val} mm {val === 62 || val === 63 ? '(Average Adult)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Prescribing Doctor / Clinic (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Elena Rostova, OD"
                        value={doctorName}
                        onChange={(e) => setDoctorName(e.target.value)}
                        className="w-full border border-hairline rounded-lg px-3 py-2 text-sm bg-[#FAF8F5]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {rxSource === 'upload' && (
                <div className="bg-white p-6 rounded-xl border border-dashed border-stone-400 text-center space-y-3">
                  <Upload className="w-8 h-8 text-[#2C4A3E] mx-auto" />
                  <p className="text-sm font-medium text-ink">
                    Upload a photo or PDF of your valid optical prescription
                  </p>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setUploadedFileName(e.target.files?.[0]?.name || '')}
                    className="text-xs mx-auto block"
                  />
                  {uploadedFileName && (
                    <p className="text-xs text-[#2C4A3E] font-semibold">
                      Attached: {uploadedFileName}
                    </p>
                  )}
                </div>
              )}

              {rxSource === 'send_later' && (
                <div className="bg-white p-4 rounded-xl border border-hairline text-sm text-muted space-y-2">
                  <p className="font-semibold text-ink">No problem — reserve your frame now.</p>
                  <p>
                    We will send a secure link after checkout so you or your optometrist can forward your prescription.
                  </p>
                  <textarea
                    rows={2}
                    placeholder="Optional notes for our opticians..."
                    value={rxNotes}
                    onChange={(e) => setRxNotes(e.target.value)}
                    className="w-full border border-hairline rounded-lg p-2 text-xs bg-[#FAF8F5]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 3: Lens Index */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-serif text-2xl font-semibold">
                  {needsRxInput ? '3. Choose Lens Thickness Index' : '2. Choose Optical Lens Material'}
                </h3>
                {needsRxInput && (
                  <span className="text-xs text-muted">
                    Max SPH: {activeSphMagnitude.toFixed(2)} · Recommended:{' '}
                    <strong className="text-[#2C4A3E]">{recommendedIndexId}</strong>
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {LENS_INDEXES.map((idx) => {
                  const isRec = idx.id === recommendedIndexId && needsRxInput;
                  return (
                    <button
                      key={idx.id}
                      onClick={() => setLensIndex(idx.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition flex items-start justify-between gap-4 ${
                        lensIndex === idx.id
                          ? 'border-[#2C4A3E] bg-white shadow-sm'
                          : 'border-hairline bg-white/75 hover:border-stone-400'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-ink">{idx.label}</span>
                          {isRec && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#2C4A3E] text-white">
                              Recommended for your Rx
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted mt-1">{idx.desc}</p>
                      </div>
                      <span className="text-sm font-semibold text-[#2C4A3E] shrink-0">
                        {idx.price === 0 ? 'Included' : `+$${idx.price}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Coatings & Tint */}
          {step === 4 && (
            <div className="space-y-5">
              <h3 className="font-serif text-2xl font-semibold">
                {needsRxInput ? '4. Protective Coatings & Sun Tints' : '3. Protective Coatings & Sun Tints'}
              </h3>

              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-950">
                <Sparkles className="w-4 h-4 text-[#2C4A3E] shrink-0" />
                <span>
                  Every Lumen Optics lens includes <strong>Anti-Reflective (AR)</strong>,{' '}
                  <strong>Anti-Scratch</strong>, and <strong>100% UVA/UVB protection</strong> at no extra cost.
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {COATINGS.map((c) => {
                  const active = selectedCoatings.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleCoating(c.id)}
                      className={`text-left p-4 rounded-xl border-2 transition ${
                        active
                          ? 'border-[#2C4A3E] bg-white shadow-sm'
                          : 'border-hairline bg-white/75 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-ink">{c.name}</span>
                        <span className="text-xs font-semibold text-[#2C4A3E]">+${c.price}</span>
                      </div>
                      <p className="text-xs text-muted mt-1">{c.desc}</p>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2C4A3E] mt-2">
                          <Check className="w-3.5 h-3.5" /> Selected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedCoatings.includes('polarized_sun') && (
                <div className="bg-white p-4 rounded-xl border border-hairline">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                    Select Sun Tint Shade
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: 'Smoke Grey Polarized', hex: '#2f3640' },
                      { name: 'Classic G-15 Green', hex: '#2f4f3e' },
                      { name: 'Warm Amber Brown', hex: '#6b4226' },
                    ].map((t) => (
                      <button
                        key={t.name}
                        onClick={() => setTintOption(t.name)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                          tintOption === t.name
                            ? 'border-[#1A1917] bg-[#1A1917] text-white'
                            : 'border-hairline bg-[#FAF8F5] text-ink'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40"
                          style={{ backgroundColor: t.hex }}
                        />
                        {t.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-hairline flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm">
            <span className="text-muted">Configured Total: </span>
            <span className="font-serif text-2xl font-bold text-ink">${grandTotal}</span>
            <span className="block text-[11px] text-muted">
              Frame ${framePrice} + Lens ${lensPackagePrice} + Coatings ${coatingsTotal}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {step > 1 && (
              <button
                onClick={() => {
                  if (!needsRxInput && step === 3) setStep(1);
                  else setStep((s) => s - 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-hairline text-sm font-medium hover:bg-stone-100"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}

            {step < 4 ? (
              <button
                onClick={() => {
                  if (!needsRxInput && step === 1) setStep(3);
                  else setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#1A1917] text-white text-sm font-semibold hover:bg-[#2C4A3E] transition"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f] transition shadow-sm"
              >
                <Eye className="w-4 h-4" /> Add Configured Pair (${grandTotal})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
