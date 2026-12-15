import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { SECTION_LABELS } from '../utils/resumeHelpers'

function SortableItem({ id, index, total, onMove }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between gap-3 border rounded-lg px-3 h-10 bg-white select-none transition-colors ${
        isDragging ? 'shadow-md border-teal-600 opacity-95 z-10' : 'border-neutral-200'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${SECTION_LABELS[id]}`}
          className="cursor-grab active:cursor-grabbing touch-none text-neutral-400 hover:text-neutral-700 p-1 rounded"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <span className="text-sm font-medium text-neutral-800 truncate">
          {SECTION_LABELS[id]}
        </span>
      </div>

      <div className="flex gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onMove(id, -1)}
          disabled={index === 0}
          aria-label={`Move ${SECTION_LABELS[id]} up`}
          className="w-7 h-7 rounded-md border border-neutral-200 flex items-center justify-center text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-50 transition-colors"
        >
          <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => onMove(id, 1)}
          disabled={index === total - 1}
          aria-label={`Move ${SECTION_LABELS[id]} down`}
          className="w-7 h-7 rounded-md border border-neutral-200 flex items-center justify-center text-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-50 transition-colors"
        >
          <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}

export default function SortableSectionList({ sectionOrder, setSectionOrder, onMove }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event) {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setSectionOrder((items) => {
        const oldIndex = items.indexOf(active.id)
        const newIndex = items.indexOf(over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
        <div className="space-y-1.5">
          {sectionOrder.map((key, index) => (
            <SortableItem
              key={key}
              id={key}
              index={index}
              total={sectionOrder.length}
              onMove={onMove}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
