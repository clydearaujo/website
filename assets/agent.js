/* WebMCP: tells AI agents in the browser what they can do on this site.
   Browsers without WebMCP skip this file's body. Nothing is sent anywhere. */
(function () {
  var mc = document.modelContext || navigator.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;
  var EMAIL = 'clyde.araujo@gmail.com';
  var SITE = 'https://clydearaujo.com';
  function reg(tool) {
    try { var p = mc.registerTool(tool); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  reg({
    name: 'get_profile',
    description: 'Returns a short professional profile of Clyde Araujo: the roles he is open to, regions, availability, headline results and how to contact him.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    execute: function () {
      return {
        name: 'Clyde Araujo',
        focus: 'CRM, customer data and MarTech transformation; AI adoption in marketing',
        openTo: 'Head, Director and VP roles. Permanent roles; fractional mandates by arrangement.',
        regions: ['Germany', 'Portugal', 'Benelux', 'Nordics'],
        availability: 'Available immediately',
        languages: ['English', 'German'],
        results: [
          'Secured and led a €14M global CRM programme at Henkel, rolled out to 12 markets',
          '2M to 5M consumers across the programme in two years',
          '+25% incremental net sales in the lead market'
        ],
        email: EMAIL,
        cv: 'Not a public download. Sent personally in reply to a short note about you and the role.',
        more: SITE + '/llms.txt'
      };
    }
  });
  reg({
    name: 'list_case_studies',
    description: 'Lists Clyde Araujo\'s case studies with headline results and links to the full text in Markdown.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true },
    execute: function () {
      return [
        { title: 'From audit to €14M: rebuilding a global CRM programme', employer: 'Henkel', results: '12 markets · 2M to 5M consumers · +25% incremental net sales in the lead market', url: SITE + '/work/crm-transformation/', markdown: SITE + '/work/crm-transformation/index.html.md' },
        { title: 'Connecting the salon chair to the shopping basket', employer: 'Henkel · Schwarzkopf Professional SalonLab', results: '+15% first-time conversion · +20% repeat purchase', url: SITE + '/work/salonlab/', markdown: SITE + '/work/salonlab/index.html.md' },
        { title: 'GenAI content at speed, with governance built in', employer: 'Henkel', results: '60 to 70% faster production · 14 assets · 2 segments', url: SITE + '/work/genai-pilot/', markdown: SITE + '/work/genai-pilot/index.html.md' }
      ];
    }
  });
  reg({
    name: 'contact_about_role',
    description: 'Opens an email draft to Clyde Araujo about a role, or to request his CV, in the user\'s own mail app. Nothing is sent automatically: the user reviews and sends the email.',
    inputSchema: {
      type: 'object',
      properties: {
        role: { type: 'string', description: 'Title of the role, for example "Director CRM".' },
        company: { type: 'string', description: 'Hiring company or search firm.' },
        message: { type: 'string', description: 'Short note about the sender and the role.' },
        request_cv: { type: 'boolean', description: 'True if the sender would like the CV.' }
      },
      required: ['role']
    },
    execute: function (a) {
      a = a || {};
      var subject = (a.request_cv ? 'CV request: ' : 'Role: ') + (a.role || '') + (a.company ? ' at ' + a.company : '');
      var url = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + (a.message ? '&body=' + encodeURIComponent(a.message) : '');
      location.href = url;
      return { status: 'draft_opened', to: EMAIL, subject: subject, note: 'The user must review and send the email.' };
    }
  });
})();
