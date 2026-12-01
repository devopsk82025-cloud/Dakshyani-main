/*
 * Additive recruitment workflow module for Deeksha Consultancy.
 * Loads after script.js. It does not replace or modify the Freelancer/Student/Engineer dashboard.
 * Existing database role mapping remains: freelancer=Student/Engineer, partner=Partner,
 * factory=Factory/Company, admin=Admin.
 */
(() => {
  const escapeHtml = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate = v => v ? new Date(v).toLocaleDateString() : '—';
  const pill = s => `<span class="rw-pill rw-${escapeHtml(String(s||'').replaceAll('_','-'))}">${escapeHtml(String(s||'').replaceAll('_',' '))}</span>`;
  const el = (id) => document.getElementById(id);
  const sb = () => getSupabase();
  const profile = () => activeProfile;
  const notify = (m) => toast(m);
  const panel = (title, description, html) => `<div class="content-card"><div class="card-heading"><div><h3>${title}</h3><p>${description}</p></div></div>${html}</div>`;
  const empty = msg => `<div class="rw-empty">${escapeHtml(msg)}</div>`;
  const input = (label,name,placeholder='',type='text',required=false) => `<label>${label}<input name="${name}" type="${type}" placeholder="${placeholder}" ${required?'required':''}></label>`;

  function removeLegacyPartnerDirectSubmit() {
    // The previous partner module allowed direct inserts into candidate_submissions.
    // Remove that legacy UI path; the new candidate pool is Admin-reviewed first.
    ['candidates','pipeline'].forEach(id => {
      document.querySelector(`[data-portal-tab="${id}"]`)?.remove();
      document.querySelector(`[data-portal-section="${id}"]`)?.remove();
    });
  }

  function appendNav(id,label) {
    if (document.querySelector(`[data-portal-tab="${id}"]`)) return;
    const b=document.createElement('button'); b.className='side-link'; b.dataset.portalTab=id; b.innerHTML=`▦ <span>${label}</span>`;
    b.addEventListener('click',()=>{ showPortalTab(id); loadSection(id).catch(e=>notify(e.message||'Unable to load recruitment data.')); });
    el('portalNav')?.appendChild(b);
  }
  function appendSection(id,label,description,body) {
    if (document.querySelector(`[data-portal-section="${id}"]`)) return;
    const section=document.createElement('div'); section.className='dash-panel hidden'; section.dataset.portalSection=id;
    section.innerHTML=panel(label,description,body); el('portalContent')?.appendChild(section);
  }

  function installRecruitmentUI() {
    const role=profile()?.role; if(!role) return;
    if(role==='partner') removeLegacyPartnerDirectSubmit();
    if(role==='factory') {
      appendNav('factory-requirements','Job requirements');
      appendNav('factory-submissions','Candidates from Admin');
      appendSection('factory-requirements','Job requirements','Create and track your factory hiring requirements.', `
        <form id="rwFactoryRequirement" class="project-form">
          ${input('Job title','title','e.g. CNC Machine Operator','text',true)}
          <div class="form-row">${input('Number of vacancies','vacancies','1','number',true)}${input('Minimum experience (years)','experience_min','e.g. 2','number')}</div>
          ${input('Required skills (comma separated)','skills','CNC, machine operation, safety')}
          <div class="form-row">${input('Salary minimum','salary_min','0','number')}${input('Salary maximum','salary_max','0','number')}</div>
          ${input('Work location','location','City, State, Country','text',true)}
          ${input('Expected joining date','joining_date','','date')}
          <label>Job description<textarea name="description" rows="4" placeholder="Responsibilities, qualifications, shift, benefits and other details"></textarea></label>
          <button class="btn btn-primary">Submit job requirement</button>
        </form><div id="rwFactoryRequirementList" class="project-list">Loading requirements…</div>`);
      appendSection('factory-submissions','Candidates submitted by Admin','Only candidates officially submitted by Admin to your factory appear here.', `<div id="rwFactoryCandidates" class="project-list">Loading submitted candidates…</div>`);
    }
    if(role==='partner') {
      appendNav('partner-sourcing','Source candidates');
      appendNav('partner-requirements','Assigned requirements');
      appendNav('partner-tracking','Candidate tracking');
      appendSection('partner-requirements','Assigned job requirements','Requirements assigned to your agency by Admin.',`<div id="rwPartnerRequirements" class="project-list">Loading assigned requirements…</div>`);
      appendSection('partner-sourcing','Source a candidate','Submit candidate details and resume to Admin for review. You cannot submit directly to a factory.',`
        <form id="rwPartnerCandidate" class="project-form">
          <label>Assigned job requirement<select name="requirement_id" id="rwPartnerRequirementSelect"><option value="">General candidate pool</option></select></label>
          <div class="form-row">${input('Candidate full name','candidate_name','Full name','text',true)}${input('Email','candidate_email','candidate@email.com','email')}</div>
          <div class="form-row">${input('Phone','candidate_phone','Phone number','tel')}${input('Professional title','candidate_title','e.g. Senior Welder')}</div>
          ${input('Skills (comma separated)','skills','Welding, fabrication, safety','text',true)}
          <div class="form-row">${input('Experience (years)','experience_years','e.g. 5','number')}${input('Current location','location','City, State')}</div>
          ${input('LinkedIn URL','linkedin_url','https://linkedin.com/in/...','url')}
          <div class="form-row"><label>Availability<select name="availability"><option value="immediate">Immediate</option><option value="2_weeks">Within 2 weeks</option><option value="1_month">Within a month</option><option value="not_sure">To be confirmed</option></select></label><label>Resume (PDF/DOC/DOCX, max 10 MB)<input type="file" name="resume_file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label></div>
          <label>Candidate notes<textarea name="notes" rows="3"></textarea></label>
          <label class="partner-consent"><input type="checkbox" name="consent_confirmed" required> I confirm the candidate has given permission to share their information with Deeksha Consultancy for recruitment purposes.</label>
          <button class="btn btn-primary">Send candidate to Admin</button>
        </form>`);
      appendSection('partner-tracking','My sourced candidates','Track Admin review and whether a candidate has been submitted to a factory.',`<div id="rwPartnerCandidates" class="project-list">Loading your candidates…</div>`);
    }
    if(role==='admin') {
      appendNav('recruitment-requirements','Factory requirements');
      appendNav('recruitment-candidates','Candidate review');
      appendNav('recruitment-submissions','Factory submissions');
      appendSection('recruitment-requirements','Factory job requirements','Review requirements and assign approved requirements to partner agencies.',`
        <div id="rwAdminRequirements" class="project-list">Loading factory requirements…</div>
        <form id="rwAssignPartner" class="project-form"><h3>Assign requirement to partner</h3><label>Requirement<select name="requirement_id" id="rwAssignRequirement" required><option value="">Choose requirement</option></select></label><label>Approved partner<select name="partner_id" id="rwAssignPartnerSelect" required><option value="">Choose partner</option></select></label><label>Assignment notes<textarea name="notes" rows="2"></textarea></label><button class="btn btn-primary">Assign requirement</button></form>`);
      appendSection('recruitment-candidates','Partner-sourced candidate review','Review candidate details and approve or reject before any factory submission.',`
        <div id="rwAdminCandidates" class="project-list">Loading candidate pool…</div>
        <form id="rwAdminSubmitCandidate" class="project-form"><h3>Submit an approved candidate to a factory</h3><label>Approved candidate<select name="candidate_id" id="rwSubmitCandidate" required><option value="">Choose approved candidate</option></select></label><label>Factory job requirement<select name="requirement_id" id="rwSubmitRequirement" required><option value="">Choose requirement</option></select></label><button class="btn btn-primary">Submit candidate to factory</button></form>`);
      appendSection('recruitment-submissions','Official factory submissions','Monitor submissions and factory decisions.',`<div id="rwAdminSubmissions" class="project-list">Loading factory submissions…</div>`);
    }
  }

  async function loadSection(id) {
    if(id==='factory-requirements') return loadFactoryRequirements();
    if(id==='factory-submissions') return loadFactorySubmissions();
    if(id==='partner-requirements') return loadPartnerRequirements();
    if(id==='partner-sourcing') return loadPartnerRequirementOptions();
    if(id==='partner-tracking') return loadPartnerCandidates();
    if(id==='recruitment-requirements') return loadAdminRequirements();
    if(id==='recruitment-candidates') return loadAdminCandidates();
    if(id==='recruitment-submissions') return loadAdminSubmissions();
  }

  async function loadFactoryRequirements() {
    const {data,error}=await sb().from('recruitment_requirements').select('*').eq('factory_id',profile().id).order('created_at',{ascending:false}); if(error) throw error;
    el('rwFactoryRequirementList').innerHTML=data.length?data.map(r=>`<article class="rw-row"><div><b>${escapeHtml(r.title)}</b><p>${escapeHtml(r.location)} · ${r.vacancies} vacancies · ${fmtDate(r.created_at)}</p>${pill(r.status)}</div></article>`).join(''):empty('No job requirements submitted yet.');
  }
  async function loadFactorySubmissions() {
    const {data:requirements,error}=await sb().from('recruitment_requirements').select('id,title').eq('factory_id',profile().id); if(error) throw error;
    if(!requirements.length){el('rwFactoryCandidates').innerHTML=empty('No requirements found.');return;}
    const {data:subs,error:e2}=await sb().from('recruitment_submissions').select('*').in('requirement_id',requirements.map(x=>x.id)).order('submitted_at',{ascending:false}); if(e2) throw e2;
    if(!subs.length){el('rwFactoryCandidates').innerHTML=empty('No candidates have been submitted to your factory by Admin yet.');return;}
    const ids=[...new Set(subs.map(x=>x.candidate_id))]; const {data:cands,error:e3}=await sb().from('recruitment_candidates').select('*').in('id',ids); if(e3) throw e3;
    const cMap=new Map(cands.map(c=>[c.id,c])); const rMap=new Map(requirements.map(r=>[r.id,r]));
    el('rwFactoryCandidates').innerHTML=subs.map(s=>{const c=cMap.get(s.candidate_id)||{};return `<article class="rw-row rw-candidate"><div><b>${escapeHtml(c.candidate_name||'Candidate')}</b><p>${escapeHtml(c.candidate_title||'')} · ${escapeHtml(c.location||'')} · ${escapeHtml((c.skills||[]).join(', '))}</p><small>Requirement: ${escapeHtml(rMap.get(s.requirement_id)?.title||'')}</small><p>${escapeHtml(c.candidate_email||'')} ${escapeHtml(c.candidate_phone||'')}</p>${pill(s.status)} <small>Submitted ${fmtDate(s.submitted_at)}</small><div class="rw-actions"><button class="mini-btn" data-resume="${escapeHtml(c.resume_path||'')}">View resume</button><select data-factory-status="${s.id}"><option value="submitted" ${s.status==='submitted'?'selected':''}>Submitted</option><option value="shortlisted" ${s.status==='shortlisted'?'selected':''}>Shortlisted</option><option value="rejected" ${s.status==='rejected'?'selected':''}>Rejected</option><option value="on_hold" ${s.status==='on_hold'?'selected':''}>On hold</option><option value="interview_scheduled" ${s.status==='interview_scheduled'?'selected':''}>Interview scheduled</option><option value="selected" ${s.status==='selected'?'selected':''}>Selected</option><option value="offer_released" ${s.status==='offer_released'?'selected':''}>Offer released</option><option value="joined" ${s.status==='joined'?'selected':''}>Joined</option></select></div></div></article>`;}).join('');
    document.querySelectorAll('[data-factory-status]').forEach(sel=>sel.addEventListener('change',async()=>{const {error}=await sb().from('recruitment_submissions').update({status:sel.value}).eq('id',sel.dataset.factoryStatus);notify(error?error.message:'Candidate status updated.');if(!error)loadFactorySubmissions();}));
    document.querySelectorAll('[data-resume]').forEach(btn=>btn.addEventListener('click',()=>openResume(btn.dataset.resume)));
  }
  async function loadPartnerRequirements() {
    const {data:as,error}=await sb().from('recruitment_requirement_assignments').select('requirement_id,notes,created_at').eq('partner_id',profile().id).order('created_at',{ascending:false}); if(error) throw error;
    if(!as.length){el('rwPartnerRequirements').innerHTML=empty('No requirements have been assigned to your agency yet.');return;}
    const {data:reqs,error:e2}=await sb().from('recruitment_requirements').select('*').in('id',as.map(a=>a.requirement_id)); if(e2) throw e2;
    el('rwPartnerRequirements').innerHTML=reqs.map(r=>`<article class="rw-row"><div><b>${escapeHtml(r.title)}</b><p>${escapeHtml(r.location)} · ${r.vacancies} vacancies · Experience: ${r.experience_min??'—'} years</p><p>${escapeHtml((r.skills||[]).join(', '))}</p>${pill(r.status)}<small>${escapeHtml(r.description||'')}</small></div></article>`).join('');
  }
  async function loadPartnerRequirementOptions() {
    const {data:as,error}=await sb().from('recruitment_requirement_assignments').select('requirement_id').eq('partner_id',profile().id); if(error) throw error;
    const sel=el('rwPartnerRequirementSelect'); if(!as.length){sel.innerHTML='<option value="">General candidate pool</option>';return;}
    const {data:reqs,error:e2}=await sb().from('recruitment_requirements').select('id,title,location').in('id',as.map(a=>a.requirement_id)); if(e2) throw e2;
    sel.innerHTML='<option value="">General candidate pool</option>'+reqs.map(r=>`<option value="${r.id}">${escapeHtml(r.title)} — ${escapeHtml(r.location)}</option>`).join('');
  }
  async function loadPartnerCandidates() {
    const {data:cands,error}=await sb().from('recruitment_candidates').select('*').eq('partner_id',profile().id).order('created_at',{ascending:false}); if(error) throw error;
    if(!cands.length){el('rwPartnerCandidates').innerHTML=empty('You have not sourced any candidates yet.');return;}
    const {data:subs,error:e2}=await sb().from('recruitment_submissions').select('candidate_id,status,submitted_at,requirement_id').in('candidate_id',cands.map(c=>c.id)); if(e2) throw e2;
    const map=new Map(subs.map(s=>[s.candidate_id,s]));
    el('rwPartnerCandidates').innerHTML=cands.map(c=>{const s=map.get(c.id);return `<article class="rw-row"><div><b>${escapeHtml(c.candidate_name)}</b><p>${escapeHtml(c.candidate_title||'')} · ${escapeHtml((c.skills||[]).join(', '))}</p><p>Admin review: ${pill(c.review_status)}</p><p>Factory submission: ${s?pill(s.status):'Not submitted to a factory yet'}</p><small>Added ${fmtDate(c.created_at)}</small></div></article>`;}).join('');
  }
  async function loadAdminRequirements() {
    const {data:reqs,error}=await sb().from('recruitment_requirements').select('*').order('created_at',{ascending:false}); if(error) throw error;
    const {data:partners,error:e2}=await sb().from('profiles').select('id,full_name,email').eq('role','partner').eq('account_status','approved'); if(e2) throw e2;
    el('rwAdminRequirements').innerHTML=reqs.length?reqs.map(r=>`<article class="rw-row"><div><b>${escapeHtml(r.title)}</b><p>Factory user: ${escapeHtml(r.factory_id)} · ${escapeHtml(r.location)} · ${r.vacancies} vacancies</p><p>${escapeHtml((r.skills||[]).join(', '))}</p>${pill(r.status)}<div class="rw-actions"><select data-req-status="${r.id}"><option value="submitted" ${r.status==='submitted'?'selected':''}>Submitted</option><option value="under_review" ${r.status==='under_review'?'selected':''}>Under review</option><option value="approved" ${r.status==='approved'?'selected':''}>Approved</option><option value="rejected" ${r.status==='rejected'?'selected':''}>Rejected</option><option value="in_progress" ${r.status==='in_progress'?'selected':''}>In progress</option><option value="on_hold" ${r.status==='on_hold'?'selected':''}>On hold</option><option value="filled" ${r.status==='filled'?'selected':''}>Filled</option><option value="closed" ${r.status==='closed'?'selected':''}>Closed</option></select></div></div></article>`).join(''):empty('No factory requirements have been submitted yet.');
    document.querySelectorAll('[data-req-status]').forEach(sel=>sel.addEventListener('change',async()=>{const {error}=await sb().from('recruitment_requirements').update({status:sel.value}).eq('id',sel.dataset.reqStatus);notify(error?error.message:'Requirement status updated.');if(!error)loadAdminRequirements();}));
    el('rwAssignRequirement').innerHTML='<option value="">Choose requirement</option>'+reqs.filter(r=>['approved','in_progress'].includes(r.status)).map(r=>`<option value="${r.id}">${escapeHtml(r.title)} — ${escapeHtml(r.location)}</option>`).join('');
    el('rwAssignPartnerSelect').innerHTML='<option value="">Choose partner</option>'+partners.map(p=>`<option value="${p.id}">${escapeHtml(p.full_name||p.email)} (${escapeHtml(p.email||'')})</option>`).join('');
  }
  async function loadAdminCandidates() {
    const {data:cands,error}=await sb().from('recruitment_candidates').select('*').order('created_at',{ascending:false}); if(error) throw error;
    el('rwAdminCandidates').innerHTML=cands.length?cands.map(c=>`<article class="rw-row"><div><b>${escapeHtml(c.candidate_name)}</b><p>${escapeHtml(c.candidate_title||'')} · ${escapeHtml(c.candidate_email||'')} · ${escapeHtml(c.candidate_phone||'')}</p><p>${escapeHtml((c.skills||[]).join(', '))} · ${c.experience_years??'—'} years · ${escapeHtml(c.location||'')}</p>${pill(c.review_status)}<p>${escapeHtml(c.notes||'')}</p><div class="rw-actions"><button class="mini-btn" data-resume="${escapeHtml(c.resume_path||'')}">View resume</button><select data-candidate-review="${c.id}"><option value="submitted_to_admin" ${c.review_status==='submitted_to_admin'?'selected':''}>Submitted to Admin</option><option value="under_review" ${c.review_status==='under_review'?'selected':''}>Under review</option><option value="approved" ${c.review_status==='approved'?'selected':''}>Approved</option><option value="needs_information" ${c.review_status==='needs_information'?'selected':''}>Needs information</option><option value="rejected" ${c.review_status==='rejected'?'selected':''}>Rejected</option></select></div></div></article>`).join(''):empty('No partner-sourced candidates yet.');
    document.querySelectorAll('[data-candidate-review]').forEach(sel=>sel.addEventListener('change',async()=>{const {error}=await sb().from('recruitment_candidates').update({review_status:sel.value}).eq('id',sel.dataset.candidateReview);notify(error?error.message:'Candidate review status saved.');if(!error)loadAdminCandidates();}));
    document.querySelectorAll('[data-resume]').forEach(btn=>btn.addEventListener('click',()=>openResume(btn.dataset.resume)));
    const approved=cands.filter(c=>c.review_status==='approved'); el('rwSubmitCandidate').innerHTML='<option value="">Choose approved candidate</option>'+approved.map(c=>`<option value="${c.id}">${escapeHtml(c.candidate_name)} — ${escapeHtml(c.candidate_title||'')}</option>`).join('');
    const {data:reqs,error:e2}=await sb().from('recruitment_requirements').select('id,title,location').in('status',['approved','in_progress']); if(e2) throw e2;
    el('rwSubmitRequirement').innerHTML='<option value="">Choose requirement</option>'+reqs.map(r=>`<option value="${r.id}">${escapeHtml(r.title)} — ${escapeHtml(r.location)}</option>`).join('');
  }
  async function loadAdminSubmissions() {
    const {data:subs,error}=await sb().from('recruitment_submissions').select('*').order('submitted_at',{ascending:false}); if(error) throw error;
    if(!subs.length){el('rwAdminSubmissions').innerHTML=empty('No official factory submissions yet.');return;}
    const ids=[...new Set(subs.map(s=>s.candidate_id))]; const rids=[...new Set(subs.map(s=>s.requirement_id))];
    const [{data:cands,error:ce},{data:reqs,error:re}]=await Promise.all([sb().from('recruitment_candidates').select('id,candidate_name,candidate_title,partner_id').in('id',ids),sb().from('recruitment_requirements').select('id,title,factory_id').in('id',rids)]); if(ce||re) throw ce||re;
    const cm=new Map(cands.map(c=>[c.id,c])), rm=new Map(reqs.map(r=>[r.id,r]));
    el('rwAdminSubmissions').innerHTML=subs.map(s=>`<article class="rw-row"><div><b>${escapeHtml(cm.get(s.candidate_id)?.candidate_name||'Candidate')}</b><p>${escapeHtml(rm.get(s.requirement_id)?.title||'Requirement')} · Factory: ${escapeHtml(rm.get(s.requirement_id)?.factory_id||'')}</p>${pill(s.status)}<small>${fmtDate(s.submitted_at)}</small></div></article>`).join('');
  }
  async function openResume(path) {
    if(!path){notify('No resume uploaded for this candidate.');return;}
    const {data,error}=await sb().storage.from('recruitment-resumes').createSignedUrl(path,300); if(error){notify(error.message);return;} window.open(data.signedUrl,'_blank','noopener');
  }

  function wireRecruitmentForms() {
    const factoryForm=el('rwFactoryRequirement'); if(factoryForm) factoryForm.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(factoryForm).entries());d.factory_id=profile().id;d.vacancies=Number(d.vacancies||1);d.experience_min=d.experience_min?Number(d.experience_min):null;d.salary_min=d.salary_min?Number(d.salary_min):null;d.salary_max=d.salary_max?Number(d.salary_max):null;d.joining_date=d.joining_date||null;d.skills=(d.skills||'').split(',').map(x=>x.trim()).filter(Boolean);const {error}=await sb().from('recruitment_requirements').insert(d);notify(error?error.message:'Job requirement submitted to Admin.');if(!error){factoryForm.reset();loadFactoryRequirements();}});
    const partnerForm=el('rwPartnerCandidate'); if(partnerForm) partnerForm.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(partnerForm);if(!fd.get('consent_confirmed')){notify('Candidate permission confirmation is required.');return;}const file=fd.get('resume_file');const id=crypto.randomUUID();let resumePath=null;
      if(file&&file.size){if(file.size>10*1024*1024){notify('Resume must be 10 MB or smaller.');return;}const ext=(file.name.split('.').pop()||'pdf').toLowerCase();resumePath=`${profile().id}/${id}/resume.${ext}`;const {error:upErr}=await sb().storage.from('recruitment-resumes').upload(resumePath,file,{upsert:false,contentType:file.type||'application/octet-stream'});if(upErr){notify(upErr.message);return;}}
      const d={id,partner_id:profile().id,requirement_id:fd.get('requirement_id')||null,candidate_name:fd.get('candidate_name'),candidate_email:fd.get('candidate_email')||null,candidate_phone:fd.get('candidate_phone')||null,candidate_title:fd.get('candidate_title')||null,skills:(fd.get('skills')||'').split(',').map(x=>x.trim()).filter(Boolean),experience_years:fd.get('experience_years')?Number(fd.get('experience_years')):null,location:fd.get('location')||null,linkedin_url:fd.get('linkedin_url')||null,resume_path:resumePath,availability:fd.get('availability'),notes:fd.get('notes')||null,consent_confirmed:true};
      const {error}=await sb().from('recruitment_candidates').insert(d);if(error){if(resumePath)await sb().storage.from('recruitment-resumes').remove([resumePath]);notify(error.message);return;}notify('Candidate sent to Admin for review.');partnerForm.reset();loadPartnerCandidates();
    });
    const assign=el('rwAssignPartner'); if(assign) assign.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(assign).entries());d.assigned_by=profile().id;const {error}=await sb().from('recruitment_requirement_assignments').upsert(d,{onConflict:'requirement_id,partner_id'});notify(error?error.message:'Requirement assigned to partner.');if(!error){assign.reset();loadAdminRequirements();}});
    const submit=el('rwAdminSubmitCandidate'); if(submit) submit.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(submit).entries());const payload={candidate_id:d.candidate_id,requirement_id:d.requirement_id,submitted_by:profile().id,status:'submitted'};const {error}=await sb().from('recruitment_submissions').insert(payload);notify(error?error.message:'Approved candidate submitted to factory.');if(!error){submit.reset();loadAdminCandidates();loadAdminSubmissions();}});
  }

  const originalRenderPortal=renderPortal;
  renderPortal=function(){
    originalRenderPortal();
    installRecruitmentUI();
    wireRecruitmentForms();
    const role=profile()?.role;
    if(role==='partner') loadPartnerRequirements().catch(e=>notify(e.message));
    if(role==='factory') loadFactoryRequirements().catch(e=>notify(e.message));
    if(role==='admin') loadAdminRequirements().catch(e=>notify(e.message));
  };
})();
