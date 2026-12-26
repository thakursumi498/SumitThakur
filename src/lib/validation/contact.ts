export {
  CollaborationInquirySchema,
  CommonInquirySchema,
  ContactInquirySchema as contactFormSchema,
  ContactInquirySchema,
  GeneralInquirySchema,
  JobInquirySchema,
  ProjectInquirySchema,
  createContactInquirySchema,
  createProjectInquirySchema,
  type CollaborationInquiryPayload,
  type ContactInquiryPayload,
  type GeneralInquiryPayload,
  type JobInquiryPayload,
  type ProjectInquiryPayload,
} from "@/lib/contact/schema";

export type { ContactFormValuesState as ContactFormValues } from "@/types/contact";
export type { ContactInquiryPayload as ContactFormPayload } from "@/lib/contact/schema";
