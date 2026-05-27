/**
 * API service — handles all communication with the FastAPI backend.
 */

const API_BASE = 'http://localhost:8000';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    if (error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend. Is the server running on port 8000?');
    }
    throw error;
  }
}

// ─── Health & Stats ─────────────────────────────────────────────────────────

export async function healthCheck() {
  return request('/api/health');
}

export async function getStats() {
  return request('/api/stats');
}

// ─── Lead Qualifier ─────────────────────────────────────────────────────────

export async function qualifyLead(messages, leadName = null, company = null) {
  return request('/api/leads/qualify', {
    method: 'POST',
    body: JSON.stringify({
      messages,
      lead_name: leadName,
      company: company,
    }),
  });
}

export async function saveLead(leadData) {
  return request('/api/leads/save', {
    method: 'POST',
    body: JSON.stringify(leadData),
  });
}

export async function getLeads() {
  return request('/api/leads/');
}

// ─── Prospect Research ──────────────────────────────────────────────────────

export async function researchProspect(companyName, additionalContext = null) {
  return request('/api/research/', {
    method: 'POST',
    body: JSON.stringify({
      company_name: companyName,
      additional_context: additionalContext,
    }),
  });
}

// ─── Outreach Generator ────────────────────────────────────────────────────

export async function generateOutreach({
  prospectName,
  company,
  role = null,
  context = null,
  productDescription = null,
  tone = 'consultative',
  isFollowup = false,
  previousEmail = null,
}) {
  return request('/api/outreach/generate', {
    method: 'POST',
    body: JSON.stringify({
      prospect_name: prospectName,
      company,
      role,
      context,
      product_description: productDescription,
      tone,
      is_followup: isFollowup,
      previous_email: previousEmail,
    }),
  });
}

// ─── Objection Handler ─────────────────────────────────────────────────────

export async function handleObjection({
  objection,
  category = null,
  context = null,
  prospectInfo = null,
}) {
  return request('/api/objections/handle', {
    method: 'POST',
    body: JSON.stringify({
      objection,
      category,
      context,
      prospect_info: prospectInfo,
    }),
  });
}

export async function getObjectionCategories() {
  return request('/api/objections/categories');
}

// ─── Call Summary ───────────────────────────────────────────────────────────

export async function summarizeCall(transcript, dealContext = null) {
  return request('/api/calls/summarize', {
    method: 'POST',
    body: JSON.stringify({
      transcript,
      deal_context: dealContext,
    }),
  });
}

export async function getCallSummaries() {
  return request('/api/calls/');
}
