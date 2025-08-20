import { useCallback } from "react";

const useTableArrowKeyNavigation = () => { 
    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTableElement>) => {
        const target = e.target as HTMLElement;

        // Ensure the target is within a table cell
        if (target.tagName === "TD" || target.tagName === "TH") {
            const cell = target as HTMLTableCellElement;
            const row = cell.parentElement as HTMLTableRowElement;
            const table = row.parentElement?.parentElement as HTMLTableElement;

            if (!table) return;

            // Find all rows and cells in the table
            const rows = Array.from(table.querySelectorAll("tr"));
            const rowIndex = rows.indexOf(row);
            const cells = Array.from(row.querySelectorAll("td, th"));
            const cellIndex = cells.indexOf(cell);

            let nextRowIndex = rowIndex;
            let nextCellIndex = cellIndex;

            switch (e.key) {
                case "ArrowUp":
                    nextRowIndex = Math.max(rowIndex - 1, 0);
                    break;
                case "ArrowDown":
                    nextRowIndex = Math.min(rowIndex + 1, rows.length - 1);
                    break;
                case "ArrowLeft":
                    nextCellIndex = Math.max(cellIndex - 1, 0);
                    break;
                case "ArrowRight":
                    nextCellIndex = Math.min(cellIndex + 1, cells.length - 1);
                    break;
                default:
                    return;
            }

            e.preventDefault();

            // Move focus to the appropriate cell
            const nextRow = rows[nextRowIndex];
            const nextCells = Array.from(nextRow.querySelectorAll("td, th"));
            const nextCell = nextCells[nextCellIndex] as HTMLElement;

            if (nextCell) {
                nextCell.focus();
            }
        }
    }, []);

    return handleKeyDown;
};

export default useTableArrowKeyNavigation;
