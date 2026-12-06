import mongoose, { Schema, models, model } from "mongoose";

export interface UserRecord {
  email: string;
  displayName: string;
  accountFor: "self" | "son" | "daughter" | "relative";
  termsAcceptedAt?: Date;
  privacyAcceptedAt?: Date;
  passwordHash: string;
  role: "member" | "moderator" | "admin";
  status: "active" | "suspended" | "deleted";
  emailVerifiedAt?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
}
export interface LimitBucketRecord { _id: string; count: number; expiresAt: Date; }
export interface ProfileRecord {
  profileId: string;
  owner: mongoose.Types.ObjectId;
  fullName: string;
  gender: "Bride" | "Groom";
  dateOfBirth: Date;
  city?: string;
  state?: string;
  education?: string;
  profession?: string;
  about?: string;
  status: "draft" | "submitted" | "under_review" | "verified" | "needs_update" | "active" | "inactive" | "rejected" | "removed";
  visibility: "private" | "members";
  consentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserRecord>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  displayName: { type: String, required: true, trim: true, maxlength: 100 },
  accountFor: { type: String, enum: ["self", "son", "daughter", "relative"], default: "self" },
  termsAcceptedAt: Date,
  privacyAcceptedAt: Date,
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["member", "moderator", "admin"], default: "member" },
  status: { type: String, enum: ["active", "suspended", "deleted"], default: "active" },
  emailVerifiedAt: Date,
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
}, { timestamps: true });

const ProfileSchema = new Schema<ProfileRecord>({
  profileId: { type: String, unique: true, index: true }, owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 100 }, gender: { type: String, enum: ["Bride", "Groom"], required: true },
  dateOfBirth: { type: Date, required: true }, city: { type: String, trim: true, maxlength: 80 }, state: { type: String, trim: true, maxlength: 80 },
  education: { type: String, trim: true, maxlength: 120 }, profession: { type: String, trim: true, maxlength: 120 }, about: { type: String, trim: true, maxlength: 2000 },
  status: { type: String, enum: ["draft", "submitted", "under_review", "verified", "needs_update", "active", "inactive", "rejected", "removed"], default: "draft", index: true },
  visibility: { type: String, enum: ["private", "members"], default: "private" }, consentAt: Date,
}, { timestamps: true });
ProfileSchema.index({ status: 1, visibility: 1, gender: 1, city: 1, state: 1 });
ProfileSchema.index({ fullName: "text", education: "text", profession: "text", city: "text" });

const LimitBucketSchema = new Schema<LimitBucketRecord>({ _id: { type: String, required: true }, count: { type: Number, required: true }, expiresAt: { type: Date, required: true, expires: 0 } });
export const LimitBucket: mongoose.Model<LimitBucketRecord> = (models.LimitBucket as mongoose.Model<LimitBucketRecord> | undefined) ?? model<LimitBucketRecord>("LimitBucket", LimitBucketSchema);

export const User: mongoose.Model<UserRecord> = (models.User as mongoose.Model<UserRecord> | undefined) ?? model<UserRecord>("User", UserSchema);
export const Profile: mongoose.Model<ProfileRecord> = (models.Profile as mongoose.Model<ProfileRecord> | undefined) ?? model<ProfileRecord>("Profile", ProfileSchema);
const ActivitySchema = new Schema({ actor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, action: { type: String, required: true }, targetProfileId: { type: String, required: true, index: true }, internalNote: { type: String, maxlength: 1000 }, createdAt: { type: Date, default: Date.now } });
export const Activity = models.Activity ?? model("Activity", ActivitySchema);






