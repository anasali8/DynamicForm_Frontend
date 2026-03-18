import type { LookupItemDto } from '../../../../shared/types'

interface LookupItemsListProps {
  items: LookupItemDto[]
  orderedItemIds: number[]
  selectedItemId: number | null
  editable: boolean
  isReorderDirty: boolean
  isMutating: boolean
  onSelectItem: (itemId: number) => void
  onToggleActive: (itemId: number, nextState: boolean) => void
  onMoveUp: (itemId: number) => void
  onMoveDown: (itemId: number) => void
  onResetOrder: () => void
  onSaveOrder: () => void
}

function resolveOrderedItems(items: LookupItemDto[], orderedItemIds: number[]) {
  const byId = new Map(items.map((item) => [item.id, item]))
  return orderedItemIds
    .map((itemId) => byId.get(itemId))
    .filter((item): item is LookupItemDto => Boolean(item))
}

export function LookupItemsList({
  items,
  orderedItemIds,
  selectedItemId,
  editable,
  isReorderDirty,
  isMutating,
  onSelectItem,
  onToggleActive,
  onMoveUp,
  onMoveDown,
  onResetOrder,
  onSaveOrder,
}: LookupItemsListProps) {
  const orderedItems = resolveOrderedItems(items, orderedItemIds)

  return (
    <section className="builder-pane">
      <header className="builder-pane-header">
        <h2>Lookup Items</h2>
      </header>

      {orderedItems.length === 0 ? (
        <p className="admin-empty">No items found.</p>
      ) : (
        <ul className="builder-field-list">
          {orderedItems.map((item, index) => {
            const isSelected = selectedItemId === item.id

            return (
              <li
                key={item.id}
                className={isSelected ? 'builder-field-item selected' : 'builder-field-item'}
              >
                <button
                  type="button"
                  className="builder-field-item-main"
                  onClick={() => onSelectItem(item.id)}
                >
                  <span className="builder-field-label">{item.label}</span>
                  <span className="builder-field-meta">
                    <span className="numeric">Value: {item.value}</span>
                    <span>Order {item.order}</span>
                    <span>{item.isActive ? 'Active' : 'Inactive'}</span>
                  </span>
                </button>

                <div className="builder-field-actions">
                  <button
                    type="button"
                    className="admin-button admin-button-ghost"
                    onClick={() => onMoveUp(item.id)}
                    disabled={!editable || index === 0}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="admin-button admin-button-ghost"
                    onClick={() => onMoveDown(item.id)}
                    disabled={!editable || index === orderedItems.length - 1}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className={
                      item.isActive
                        ? 'admin-button admin-button-danger'
                        : 'admin-button admin-button-primary'
                    }
                    onClick={() => onToggleActive(item.id, !item.isActive)}
                    disabled={!editable || isMutating}
                  >
                    {item.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <footer className="builder-order-actions">
        <button
          type="button"
          className="admin-button admin-button-ghost"
          onClick={onResetOrder}
          disabled={!editable || !isReorderDirty || isMutating}
        >
          Reset Order
        </button>
        <button
          type="button"
          className="admin-button admin-button-primary"
          onClick={onSaveOrder}
          disabled={!editable || !isReorderDirty || isMutating}
        >
          Save Order
        </button>
      </footer>
    </section>
  )
}
