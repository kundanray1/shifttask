import selectionReducer, {
  setSelectedDoctor,
  setSelectedDate,
  clearSelection,
  selectHasValidSelection,
  type SelectionState,
} from "./selectionSlice"

const mockSlot = {
  doctorId: "Dr. Test",
  date: "2025-01-06",
  start: "09:00",
  end: "09:30",
}

describe("selectionSlice", () => {
  it("clears date and slot when doctor changes", () => {
    const state = selectionReducer(
      { doctorId: "Dr. A", date: "2025-01-05", slot: mockSlot },
      setSelectedDoctor("Dr. B"),
    )
    expect(state.doctorId).toBe("Dr. B")
    expect(state.date).toBeNull()
    expect(state.slot).toBeNull()
  })

  it("clears slot when date changes", () => {
    const state = selectionReducer(
      { doctorId: "Dr. Test", date: "2025-01-05", slot: mockSlot },
      setSelectedDate("2025-01-06"),
    )
    expect(state.slot).toBeNull()
  })

  it("clears entire selection on clearSelection", () => {
    const initial: SelectionState = { doctorId: null, date: null, slot: null }
    const state = selectionReducer(
      { doctorId: "Dr. Test", date: "2025-01-06", slot: mockSlot },
      clearSelection(),
    )
    expect(state).toEqual(initial)
  })

  it("selectHasValidSelection is false when incomplete", () => {
    expect(selectHasValidSelection({ selection: { doctorId: null, date: null, slot: null } })).toBe(
      false,
    )
  })

  it("selectHasValidSelection is false with only doctor selected", () => {
    expect(
      selectHasValidSelection({ selection: { doctorId: "Dr. Test", date: null, slot: null } }),
    ).toBe(false)
  })
})
