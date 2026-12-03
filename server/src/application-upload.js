import { Fields, invalid, isEmail } from '../../shared/validation.mjs';

const maxCv = 5 * 1024 * 1024;
const fieldsAllowed = ['studentName','studentId','email','phone','positionId','motivation','availabilitySlotIds','cv'];
export const positionsFor = campaign => campaign.departments.flatMap(department => department.positions);

export async function readApplicationForm(req) {
  const type = req.get('Content-Type') ?? '';
  if (!/^multipart\/form-data(?:\s*;|$)/i.test(type)) invalid({ body: 'Use multipart form data.' });
  const maxRequest = maxCv + 128 * 1024;
  if (Number(req.get('Content-Length')) > maxRequest) invalid({ cv: 'Use a PDF of at most 5 MiB.' });
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxRequest) invalid({ cv: 'Use a PDF of at most 5 MiB.' });
    chunks.push(chunk);
  }
  try {
    return await new Request('http://localhost/', {
      method: 'POST', headers: { 'Content-Type': type }, body: Buffer.concat(chunks),
    }).formData();
  } catch {
    invalid({ body: 'Malformed multipart form data.' });
  }
}

export async function applicationInput(form, campaign, setup) {
  const fields = new Fields();
  for (const key of new Set(form.keys())) {
    if (!fieldsAllowed.includes(key)) fields.add(key, 'Unexpected form field.');
    if (key !== 'availabilitySlotIds' && form.getAll(key).length !== 1) fields.add(key, 'Supply this field once.');
  }
  const student = {
    name: fields.text(form.get('studentName'), 'studentName', 120, { min: 1 }),
    studentId: fields.text(form.get('studentId'), 'studentId', 32, { min: 1, test: value => /^[\w-]+$/.test(value) }),
    email: fields.text(form.get('email'), 'email', 254, { min: 1, test: isEmail }),
    phone: fields.text(form.get('phone'), 'phone', 25, { min: 7, test: value => /^[+()\d -]+$/.test(value) && value.replace(/\D/g, '').length >= 7 }),
  };
  const positionId = fields.choice(form.get('positionId'), 'positionId', positionsFor(campaign).map(({ id }) => id));
  const motivation = fields.text(form.get('motivation'), 'motivation', Infinity, {
    min: 1, test: value => value.split(/\s+/u).length <= 300,
  });
  const availabilitySlotIds = fields.ids(form.getAll('availabilitySlotIds'), 'availabilitySlotIds', 1, 240,
    new Set(setup.slots.map(({ id }) => id)));
  const file = form.get('cv');
  if (!file || typeof file === 'string' || file.size > maxCv ||
      !Buffer.from(await file.slice(0, 5).arrayBuffer()).equals(Buffer.from('%PDF-'))) {
    fields.add('cv', 'Use a PDF of at most 5 MiB.');
  }
  fields.check();
  const safe = Array.from(file.name).length <= 120 && /^[^/\\\x00-\x1f\x7f"]+\.pdf$/i.test(file.name);
  return { positionId, file, details: { student, motivation, availabilitySlotIds, internalNote: '',
    cv: { fileName: safe ? file.name : 'cv.pdf', sizeBytes: file.size } } };
}
