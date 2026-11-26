import { useCallback, useEffect, useState } from 'react';
import {
  Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface,
  DialogTitle, Input, Select, Textarea
} from '@fluentui/react-components';
import { Delete24Regular, Edit24Regular, Search24Regular } from '@fluentui/react-icons';
import { createResource, deleteResource, getResource, updateResource } from '../api.js';
import { resources } from '../config.js';
import PageHeader from '../components/PageHeader.jsx';
import LoadingState from '../components/LoadingState.jsx';

const PAGE_SIZE = 8;

export default function EntityPage({ resource }) {
  const config = resources[resource];
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lookups, setLookups] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: PAGE_SIZE, search };
      if (resource === 'orders' && statusFilter) params.status = statusFilter;
      if (resource === 'products' && categoryFilter) params.categoryId = categoryFilter;
      const result = await getResource(resource, params);
      setRows(result.data);
      setPagination(result.pagination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, page, resource, search, statusFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    let active = true;
    const linkedResources = [...new Set(config.fields.filter((field) => field.resource).map((field) => field.resource))];
    Promise.all(linkedResources.map(async (name) => {
      const result = await getResource(name, { limit: 100 });
      return [name, result.data];
    })).then((entries) => {
      if (active) setLookups(Object.fromEntries(entries));
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    });
    return () => { active = false; };
  }, [config.fields]);

  function openEditor(item = null) {
    const values = {};
    for (const field of config.fields) {
      const value = item?.[field.key];
      values[field.key] = value ?? (field.type === 'select' && field.options ? field.options[0] : '');
    }
    setEditor({ item, values });
  }

  function updateField(key, value) {
    setEditor((current) => ({ ...current, values: { ...current.values, [key]: value } }));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const values = { ...editor.values };
    for (const field of config.fields) {
      if (field.type === 'number' && values[field.key] !== '') values[field.key] = Number(values[field.key]);
    }
    try {
      if (editor.item) await updateResource(resource, editor.item.id, values);
      else await createResource(resource, values);
      setEditor(null);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item[config.columns[0].key]}"? This action cannot be undone.`)) return;
    setError('');
    try {
      await deleteResource(resource, item.id);
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <PageHeader title={config.title} description={config.description} onAdd={() => openEditor()} addLabel={`Add ${config.singular}`} />
      {error && <div className="alert-error" role="alert">{error}</div>}
      <div className="panel entity-panel">
        <div className="table-toolbar">
          <div className="search-wrap">
            <Search24Regular />
            <Input aria-label={`Search ${config.title.toLowerCase()}`} placeholder={`Search ${config.title.toLowerCase()}…`} value={search}
              onChange={(_, data) => { setSearch(data.value); setPage(1); }} />
          </div>
          <div className="toolbar-right">
            {resource === 'orders' && (
              <Select aria-label="Filter by status" value={statusFilter} onChange={(_, data) => { setStatusFilter(data.value); setPage(1); }}>
                <option value="">All statuses</option>
                {['Pending', 'Processing', 'Shipped', 'Delivered'].map((status) => <option key={status} value={status}>{status}</option>)}
              </Select>
            )}
            {resource === 'products' && (
              <Select aria-label="Filter by category" value={categoryFilter} onChange={(_, data) => { setCategoryFilter(data.value); setPage(1); }}>
                <option value="">All categories</option>
                {(lookups.categories || []).map((category) => <option key={category.id} value={category.id}>{category.categoryName}</option>)}
              </Select>
            )}
            <span className="result-count">{pagination.total} {pagination.total === 1 ? config.singular : config.title.toLowerCase()}</span>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr>{config.columns.map((column) => <th key={column.key}>{column.label}</th>)}<th className="actions-heading">Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={config.columns.length + 1}><LoadingState /></td></tr> : rows.length === 0 ?
                <tr><td colSpan={config.columns.length + 1} className="empty-cell">No {config.title.toLowerCase()} found. Try a different search or add a new {config.singular}.</td></tr> :
                rows.map((row) => (
                  <tr key={row.id}>
                    {config.columns.map((column) => (
                      <td key={column.key}>
                        {column.key === 'status' ? <span className={`status-pill status-${String(row[column.key]).toLowerCase()}`}>{row[column.key]}</span> :
                          column.format ? column.format(row[column.key]) : row[column.key] || '—'}
                      </td>
                    ))}
                    <td className="row-actions">
                      <Button appearance="subtle" icon={<Edit24Regular />} aria-label={`Edit ${config.singular}`} onClick={() => openEditor(row)} />
                      <Button appearance="subtle" icon={<Delete24Regular />} aria-label={`Delete ${config.singular}`} onClick={() => remove(row)} />
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>Showing {pagination.total ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, pagination.total)} of {pagination.total}</span>
          <div>
            <Button size="small" appearance="secondary" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button>
            <span className="page-number">{page} / {Math.max(pagination.totalPages, 1)}</span>
            <Button size="small" appearance="secondary" disabled={page >= pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </div>
        </div>
      </div>
      <Dialog open={Boolean(editor)} onOpenChange={(_, data) => { if (!data.open && !saving) setEditor(null); }}>
        <DialogSurface>
          <form onSubmit={save}>
            <DialogBody>
              <DialogTitle>{editor?.item ? `Edit ${config.singular}` : `Add ${config.singular}`}</DialogTitle>
              <DialogContent>
                <div className="form-grid">
                  {editor && config.fields.map((field) => (
                    <label className={`form-field ${field.type === 'textarea' ? 'form-field-wide' : ''}`} key={field.key}>
                      <span>{field.label}{field.required && <b className="required-mark"> *</b>}</span>
                      {field.type === 'textarea' ?
                        <Textarea value={editor.values[field.key]} onChange={(_, data) => updateField(field.key, data.value)} rows={3} /> :
                        field.type === 'select' ?
                          <Select value={editor.values[field.key]} required={field.required} onChange={(_, data) => updateField(field.key, data.value)}>
                            {field.options?.map((option) => <option value={option} key={option}>{option}</option>)}
                            {field.resource && (lookups[field.resource] || []).map((option) => (
                              <option value={option.id} key={option.id}>{option[field.optionLabel]}</option>
                            ))}
                          </Select> :
                          <Input type={field.type || 'text'} value={editor.values[field.key]} required={field.required} min={field.min} step={field.step}
                            onChange={(_, data) => updateField(field.key, data.value)} />
                      }
                    </label>
                  ))}
                </div>
              </DialogContent>
              <DialogActions>
                <Button appearance="secondary" type="button" disabled={saving} onClick={() => setEditor(null)}>Cancel</Button>
                <Button appearance="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editor?.item ? 'Save changes' : `Create ${config.singular}`}</Button>
              </DialogActions>
            </DialogBody>
          </form>
        </DialogSurface>
      </Dialog>
    </>
  );
}
