"use client";
import { configureStore, createSlice } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import { persistReducer, persistStore } from 'redux-persist';
import { combineReducers } from 'redux';

const initialData = [
  { id: 1, name: 'Aarav Sharma', email: 'aarav.sharma@example.in', age: 28, role: 'Developer', department: 'Engineering', location: 'Mumbai' },
  { id: 2, name: 'Priya Singh', email: 'priya.singh@example.in', age: 34, role: 'Manager', department: 'Sales', location: 'Delhi' },
  { id: 3, name: 'Rahul Verma', email: 'rahul.verma@example.in', age: 45, role: 'Designer', department: 'Design', location: 'Bengaluru' },
  { id: 4, name: 'Ananya Patel', email: 'ananya.patel@example.in', age: 29, role: 'Developer', department: 'Engineering', location: 'Ahmedabad' },
  { id: 5, name: 'Karan Kapoor', email: 'karan.kapoor@example.in', age: 38, role: 'Analyst', department: 'Finance', location: 'Chennai' },
  { id: 6, name: 'Sanya Mehta', email: 'sanya.mehta@example.in', age: 31, role: 'Manager', department: 'Marketing', location: 'Pune' },
  { id: 7, name: 'Vikram Rao', email: 'vikram.rao@example.in', age: 42, role: 'Developer', department: 'Engineering', location: 'Hyderabad' },
  { id: 8, name: 'Isha Nair', email: 'isha.nair@example.in', age: 26, role: 'Designer', department: 'Design', location: 'Kochi' },
  { id: 9, name: 'Suresh Reddy', email: 'suresh.reddy@example.in', age: 50, role: 'Director', department: 'Executive', location: 'Visakhapatnam' },
  { id: 10, name: 'Meera Rao', email: 'meera.rao@example.in', age: 33, role: 'Analyst', department: 'Finance', location: 'Kolkata' },
  { id: 11, name: 'Arjun Desai', email: 'arjun.desai@example.in', age: 39, role: 'Scientist', department: 'Research', location: 'Nagpur' },
  { id: 12, name: 'Tanvi Joshi', email: 'tanvi.joshi@example.in', age: 27, role: 'Developer', department: 'Engineering', location: 'Indore' },
];

const defaultColumns = [
  { id: 'name', label: 'Name', visible: true },
  { id: 'email', label: 'Email', visible: true },
  { id: 'age', label: 'Age', visible: true },
  { id: 'role', label: 'Role', visible: true },
  { id: 'department', label: 'Department', visible: false },
  { id: 'location', label: 'Location', visible: false },
];

const dataSlice = createSlice({
  name: 'data',
  initialState: initialData,
  reducers: {
    setData: (state, action) => action.payload,
    addRows: (state, action) => {
      return [...state, ...action.payload];
    },
    updateRow: (state, action) => {
      const idx = state.findIndex(r => r.id === action.payload.id);
      if (idx !== -1) state[idx] = action.payload;
    },
    deleteRow: (state, action) => state.filter(r => r.id !== action.payload),
  }
});

const columnsSlice = createSlice({
  name: 'columns',
  initialState: defaultColumns,
  reducers: {
    setColumns: (state, action) => action.payload,
    toggleColumn: (state, action) => state.map(col => col.id === action.payload ? { ...col, visible: !col.visible } : col),
    addColumn: (state, action) => { state.push(action.payload); }
  }
});

const rootReducer = combineReducers({
  data: dataSlice.reducer,
  columns: columnsSlice.reducer,
});

const persistConfig = { key: 'root', storage };
const persistedReducer = persistReducer(persistConfig, rootReducer);

export const { setData, addRows, updateRow, deleteRow } = dataSlice.actions;
export const { setColumns, toggleColumn, addColumn } = columnsSlice.actions;

export const store = configureStore({ reducer: persistedReducer });
export const persistor = persistStore(store);

export default store;
