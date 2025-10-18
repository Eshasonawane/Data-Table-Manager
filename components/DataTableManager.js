"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Papa from 'papaparse';
import { addRows, updateRow, deleteRow, addColumn, toggleColumn } from '../store/store';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Snackbar from '@mui/material/Snackbar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { Download, Upload, Settings, Plus, Sun, Moon, Edit2, Trash2, Save, X, Check } from 'lucide-react';

import { useContext } from 'react';
import { ThemeModeContext } from '../lib/themeContext';

const DataTableManager = () => {
  const data = useSelector(s => s.data);
  const columns = useSelector(s => s.columns);
  const dispatch = useDispatch();

  const { mode: muiMode, setMode: setMuiMode } = useContext(ThemeModeContext);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('');
  const [order, setOrder] = useState('asc');
  const [columnDialogOpen, setColumnDialogOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [editingRows, setEditingRows] = useState({});
  const [editedData, setEditedData] = useState({});
  const [snackbarState, setSnackbarState] = useState({ open: false, message: '', severity: 'info' });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  // New states for adding rows
  const [newRowDialogOpen, setNewRowDialogOpen] = useState(false);
  const [newRowData, setNewRowData] = useState({});

  useEffect(()=>{ if (!columns || columns.length===0) { /* noop */ } },[columns]);

  const visibleColumns = columns.filter(c=>c.visible);

  const filteredData = useMemo(()=>{
    const s = search.toLowerCase();
    return data.filter(row => Object.values(row).some(v => String(v).toLowerCase().includes(s)));
  },[data, search]);

  const sortedData = useMemo(()=>{
    if (!orderBy) return filteredData;
    return [...filteredData].sort((a,b)=>{
      const aVal = a[orderBy]; const bVal = b[orderBy];
      if (typeof aVal === 'number' && typeof bVal === 'number') return order==='asc' ? aVal-bVal : bVal-aVal;
      const aStr = String(aVal||'').toLowerCase(); const bStr = String(bVal||'').toLowerCase();
      if (order==='asc') return aStr<bStr?-1:aStr>bStr?1:0; return aStr>bStr?-1:aStr<bStr?1:0;
    });
  },[filteredData, orderBy, order]);

  const handleRequestSort = (colId) => {
    const isAsc = orderBy === colId && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(colId);
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => { setRowsPerPage(parseInt(e.target.value,10)); setPage(0); };

  const showSnackbar = (message, severity='info') => setSnackbarState({ open:true, message, severity });
  const closeSnackbar = () => setSnackbarState({ open:false, message:'', severity:'info' });

  const handleImportCSV = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    Papa.parse(file, { header:true, skipEmptyLines:true, complete: (res)=>{
      if (res.errors && res.errors.length) { showSnackbar('CSV parse error','error'); return; }
      const rows = res.data.map((row, idx)=>{
        const id = data.length + idx + 1; const parsed = { id };
        Object.entries(row).forEach(([k,v])=>{ const key = k.toLowerCase().replace(/\s+/g,'_'); const num = Number(v); parsed[key]= v===''? '': (isNaN(num)? v : num); if (!columns.find(c=>c.id===key)) dispatch(addColumn({ id:key, label:k, visible:true })); });
        return parsed;
      });
      dispatch(addRows(rows)); showSnackbar(`Imported ${rows.length} rows`,'success');
    }, error: ()=> showSnackbar('Error reading CSV','error') });
    e.target.value='';
  };

  const handleExportCSV = () => {
    const headers = visibleColumns.map(c=>c.label);
    const rows = sortedData.map(r=> visibleColumns.map(c=> r[c.id] ?? '').join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `export-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url); showSnackbar('Export ready','success');
  };

  const handleEditRow = (id) => { setEditingRows(prev=>({...prev, [id]:true})); const row = data.find(r=>r.id===id); setEditedData(prev=>({...prev, [id]:{...row}})); };
  const handleCancelEdit = (id) => { setEditingRows(prev=>{ const copy={...prev}; delete copy[id]; return copy; }); setEditedData(prev=>{ const copy={...prev}; delete copy[id]; return copy; }); };
  const handleSaveEdit = (id) => { const edited = editedData[id]; if (edited.age && isNaN(edited.age)) { showSnackbar('Age must be numeric','error'); return; } if (edited.email && !edited.email.includes('@')) { showSnackbar('Invalid email','error'); return; } dispatch(updateRow(edited)); handleCancelEdit(id); showSnackbar('Saved','success'); };

  const handleSaveAll = () => { Object.keys(editingRows).forEach(id=>{ const edited = editedData[id]; if (edited) dispatch(updateRow(edited)); }); setEditingRows({}); setEditedData({}); showSnackbar('All saved','success'); };
  const handleCancelAll = () => { setEditingRows({}); setEditedData({}); showSnackbar('Cancelled','info'); };

  const handleFieldChange = (id, field, value) => setEditedData(prev=>({ ...prev, [id]: { ...prev[id], [field]: value } }));

  const handleDeleteRow = (id)=>{ dispatch(deleteRow(id)); setDeleteConfirm({ open:false, id:null }); showSnackbar('Deleted','info'); };

  const handleToggleColumn = (id) => dispatch(toggleColumn(id));
  const handleAddColumn = () => { if (!newColumnName) return; const id = newColumnName.toLowerCase().replace(/\s+/g,'_'); dispatch(addColumn({ id, label: newColumnName, visible:true })); setNewColumnName(''); showSnackbar('Column added','success'); };

  // NEW: handlers for adding a single new row
  const openNewRowDialog = () => {
    // build an empty new row object based on current columns
    const nextId = data.reduce((m,r)=>Math.max(m, r.id || 0), 0) + 1;
    const base = { id: nextId };
    columns.forEach(c=> base[c.id] = '');
    setNewRowData(base);
    setNewRowDialogOpen(true);
  };

  const handleNewRowChange = (field, value) => setNewRowData(prev=>({ ...prev, [field]: value }));

  const handleSaveNewRow = () => {
    // basic validation example (you can extend)
    if (!newRowData) { showSnackbar('No data','error'); return; }
    dispatch(addRows([newRowData]));
    setNewRowDialogOpen(false);
    setNewRowData({});
    showSnackbar('Row added','success');
  };

  // pagination slice
  const paginated = sortedData.slice(page*rowsPerPage, page*rowsPerPage+rowsPerPage);

  return (
    <Box sx={{ p: 2 }}>
      <AppBar position="static" color="transparent" elevation={0} sx={{ mb:2 }}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ width: 40 }} />
          <Typography variant="h4" sx={{ fontWeight: 'bold', textAlign: 'center' }}>Data Table Manager</Typography>
          <Box>
            <Tooltip title="Toggle theme">
              <IconButton onClick={() => setMuiMode && setMuiMode(muiMode === 'dark' ? 'light' : 'dark')}>
                {muiMode === 'dark' ? <Sun /> : <Moon />}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      <Paper sx={{ p:2, mb:2 }}>
        <Stack direction={{ xs:'column', sm:'row' }} spacing={2} alignItems="center">
          <TextField size="small" placeholder="Search all fields..." value={search} onChange={e=>setSearch(e.target.value)} sx={{ flex:1 }} />

          <Button variant="outlined" startIcon={<Settings/>} onClick={()=>setColumnDialogOpen(true)}>Manage Columns</Button>

          {/* Add new row button */}
          <Button variant="contained" startIcon={<Plus/>} onClick={openNewRowDialog}>Add Row</Button>

          <label>
            <input type="file" accept=".csv" onChange={handleImportCSV} style={{ display:'none' }} />
            <Button component="span" variant="outlined" startIcon={<Upload/>}>Import CSV</Button>
          </label>

          <Button variant="contained" startIcon={<Download/>} onClick={handleExportCSV}>Export CSV</Button>
        </Stack>
      </Paper>

      {Object.keys(editingRows).length>0 && (
        <Paper sx={{ p:2, mb:2 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Button color="success" variant="contained" startIcon={<Check/>} onClick={handleSaveAll}>Save All</Button>
            <Button variant="outlined" startIcon={<X/>} onClick={handleCancelAll}>Cancel All</Button>
            <Typography variant="body2">{Object.keys(editingRows).length} row(s) editing</Typography>
          </Stack>
        </Paper>
      )}

      <TableContainer component={Paper} sx={{ mb:2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {visibleColumns.map(col=> (
                <TableCell key={col.id} onClick={()=>handleRequestSort(col.id)} sx={{ cursor:'pointer', userSelect:'none' }}>{col.label}</TableCell>
              ))}
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map(row=> (
              <TableRow key={row.id} hover>
                {visibleColumns.map(col=> (
                  <TableCell key={col.id}>
                    {editingRows[row.id] ? (
                      <TextField size="small" value={editedData[row.id]?.[col.id] ?? ''} onChange={e=>handleFieldChange(row.id, col.id, e.target.value)} fullWidth />
                    ) : (
                      row[col.id]
                    )}
                  </TableCell>
                ))}
                <TableCell align="center">
                  {editingRows[row.id] ? (
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <IconButton onClick={()=>handleSaveEdit(row.id)} color="success"><Save/></IconButton>
                      <IconButton onClick={()=>handleCancelEdit(row.id)} color="error"><X/></IconButton>
                    </Stack>
                  ) : (
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <IconButton onClick={()=>handleEditRow(row.id)}><Edit2/></IconButton>
                      <IconButton onClick={()=>setDeleteConfirm({ open:true, id: row.id })} color="error"><Trash2/></IconButton>
                    </Stack>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination component="div" count={sortedData.length} page={page} onPageChange={handleChangePage} rowsPerPage={rowsPerPage} onRowsPerPageChange={handleChangeRowsPerPage} rowsPerPageOptions={[5,10,25]} />

      <Dialog open={columnDialogOpen} onClose={()=>setColumnDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Manage Columns</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ mt:1 }}>
            {columns.map(c=> (
              <FormControlLabel key={c.id} control={<Checkbox checked={c.visible} onChange={()=>handleToggleColumn(c.id)} />} label={c.label} />
            ))}

            <Stack direction="row" spacing={1} sx={{ mt:1 }}>
              <TextField size="small" placeholder="New column name" value={newColumnName} onChange={e=>setNewColumnName(e.target.value)} fullWidth />
              <Button variant="contained" startIcon={<Plus/>} onClick={handleAddColumn}>Add</Button>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setColumnDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog for confirming delete */}
      <Dialog open={deleteConfirm.open} onClose={()=>setDeleteConfirm({ open:false, id:null })}>
        <DialogTitle>Confirm delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this row?</DialogContent>
        <DialogActions>
          <Button onClick={()=>setDeleteConfirm({ open:false, id:null })}>Cancel</Button>
          <Button onClick={()=>handleDeleteRow(deleteConfirm.id)} color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog for adding a new row */}
      <Dialog open={newRowDialogOpen} onClose={()=>setNewRowDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add New Row</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt:1 }}>
            {visibleColumns.map(c=> (
              <TextField key={c.id} label={c.label} size="small" value={newRowData[c.id] ?? ''} onChange={e=>handleNewRowChange(c.id, e.target.value)} fullWidth />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setNewRowDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveNewRow}>Add</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbarState.open} autoHideDuration={3000} onClose={closeSnackbar} message={snackbarState.message} />
    </Box>
  );
};

export default DataTableManager;
