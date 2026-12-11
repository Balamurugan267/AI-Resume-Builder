import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Untitled resume' },
    template: { type: String, enum: ['classic', 'modern'], default: 'classic' },
    personal: {
      fullName: { type: String, default: '' },
      headline: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    summary: { type: String, default: '' },
    experience: [
      { company: String, role: String, start: String, end: String, description: String },
    ],
    education: [{ school: String, degree: String, start: String, end: String }],
    skills: [String],
    projects: [{ name: String, link: String, description: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);
