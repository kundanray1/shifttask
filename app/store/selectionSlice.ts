import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { DoctorId, ISODateString, Slot } from "@/types"

export interface SelectionState {
  doctorId: DoctorId | null
  date: ISODateString | null
  slot: Slot | null
}

const initialState: SelectionState = {
  doctorId: null,
  date: null,
  slot: null,
}

const selectionSlice = createSlice({
  name: "selection",
  initialState,
  reducers: {
    setSelectedDoctor(state, action: PayloadAction<DoctorId>) {
      state.doctorId = action.payload
      state.date = null
      state.slot = null
    },
    setSelectedDate(state, action: PayloadAction<ISODateString>) {
      state.date = action.payload
      state.slot = null
    },
    setSelectedSlot(state, action: PayloadAction<Slot>) {
      state.slot = action.payload
    },
    clearSelection() {
      return initialState
    },
  },
})

export const { setSelectedDoctor, setSelectedDate, setSelectedSlot, clearSelection } =
  selectionSlice.actions

export const selectDoctor = (state: { selection: SelectionState }) => state.selection.doctorId
export const selectDate = (state: { selection: SelectionState }) => state.selection.date
export const selectSlot = (state: { selection: SelectionState }) => state.selection.slot
export const selectHasValidSelection = (state: { selection: SelectionState }) =>
  !!(state.selection.doctorId && state.selection.date && state.selection.slot)

export default selectionSlice.reducer
