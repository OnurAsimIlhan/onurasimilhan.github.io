/** Things that are the same in both languages. */
export const site = {
  name: 'Onur Asım İlhan',
  email: 'onurasimilhan01@gmail.com',
  linkedin: 'https://linkedin.com/in/onurasim',
  github: 'https://github.com/OnurAsimIlhan',
  /**
   * The CV as a PDF, made by Google from the document itself, so an edit there is in the next download.
   * The document has to stay open to “anyone with the link”. With null the button is hidden.
   */
  cv: 'https://docs.google.com/document/d/18mjs5uIBCHGbyUDCLIlloXNRgpUtpGhUscL0ZPkXzNw/export?format=pdf' as
    string | null,
  /** The web address, without a slash at the end. Used for link previews and language links. */
  url: 'https://onurasimilhan.github.io' as string | null,
};
