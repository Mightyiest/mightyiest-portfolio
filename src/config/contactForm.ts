export interface ContactFormConfig {
  viewformUrl: string;
  formResponseUrl: string;
  fields: {
    name: string;
    contact: string;
    projectType: string;
    message: string;
  };
}

// Populated with live Google Form responder endpoint & entry field IDs
export const CONTACT_FORM_CONFIG: ContactFormConfig = {
  viewformUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSdIOzyZzthDXfD5M5KBnZb4VWECwo5tC1tElAkJmSEWU7AmMQ/viewform',
  formResponseUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSdIOzyZzthDXfD5M5KBnZb4VWECwo5tC1tElAkJmSEWU7AmMQ/formResponse',
  fields: {
    name: 'entry.1688991286',
    contact: 'entry.1642963008',
    projectType: 'entry.560208820',
    message: 'entry.919060076',
  },
};
