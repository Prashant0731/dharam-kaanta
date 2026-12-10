const fs = require("fs");
const path = require("path");

// Fix DashboardPage.tsx - rewrite the entire pagination section
const dashboardPagePath = path.join(__dirname, "frontend", "src", "pages", "DashboardPage.tsx");
let dashboardContent = fs.readFileSync(dashboardPagePath, "utf8");

// Replace the entire pagination-right div section (lines around 500-560)
// Find and replace the corrupted pagination buttons
const paginationPattern = /<div className=.pagination-right. id=.dashPaginationBtns.>[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*\{\/\* Delete Confirm Modal \*\//;

const newPaginationSection = `<div className='pagination-right' id='dashPaginationBtns'>
            <Button
              variant='subtle'
              size='sm'
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              className='page-btn'
            >
              <span className="w-4 h-4 flex items-center justify-center">{"\\u00AB\\u00AB"}</span>
            </Button>
            <Button
              variant='subtle'
              size='sm'
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className='page-btn'
            >
              <span className="w-4 h-4 flex items-center justify-center">{"\\u00AB"}</span>
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum = i + 1;
              const startPage = Math.max(1, Math.min(totalPages - 4, currentPage - 2));
              pageNum = startPage + i;
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "primary" : "subtle"}
                  size="sm"
                  className={currentPage === pageNum ? "page-btn active" : "page-btn"}
                  onClick={() => goToPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button
              variant="subtle"
              size="sm"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="page-btn"
            >
              <span className="w-4 h-4 flex items-center justify-center">{"\\u00BB"}</span>
            </Button>
            <Button
              variant="subtle"
              size="sm"
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className="page-btn"
            >
              <span className="w-4 h-4 flex items-center justify-center">{"\\u00BB\\u00BB"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirm Modal */`;

dashboardContent = dashboardContent.replace(paginationPattern, newPaginationSection);

fs.writeFileSync(dashboardPagePath, dashboardContent, "utf8");
console.log("Fixed DashboardPage.tsx pagination");

// Fix SearchPage.tsx - rewrite the entire pagination section
const searchPagePath = path.join(__dirname, "frontend", "src", "pages", "SearchPage.tsx");
let searchContent = fs.readFileSync(searchPagePath, "utf8");

const searchPaginationPattern = /<div className=.pagination-right.>[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*\{\/\* Delete Confirm Modal \*\//;

const newSearchPaginationSection = `<div className="pagination-right">
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(1)}
                disabled={currentPage === 1}
                className="page-btn"
              >
                <span className="w-4 h-4 flex items-center justify-center">{"\\u00AB\\u00AB"}</span>
              </Button>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="page-btn"
              >
                <span className="w-4 h-4 flex items-center justify-center">{"\\u00AB"}</span>
              </Button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum = i + 1;
                const startPage = Math.max(1, Math.min(totalPages - 4, currentPage - 2));
                pageNum = startPage + i;
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "primary" : "subtle"}
                    size="sm"
                    className={currentPage === pageNum ? "page-btn active" : "page-btn"}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                <span className="w-4 h-4 flex items-center justify-center">{"\\u00BB"}</span>
              </Button>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => goToPage(totalPages)}
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                <span className="w-4 h-4 flex items-center justify-center">{"\\u00BB\\u00BB"}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirm Modal */`;

searchContent = searchContent.replace(searchPaginationPattern, newSearchPaginationSection);

fs.writeFileSync(searchPagePath, searchContent, "utf8");
console.log("Fixed SearchPage.tsx pagination");

// Fix WorkingPage.tsx - fix template literals
const workingPagePath = path.join(__dirname, "frontend", "src", "pages", "WorkingPage.tsx");
let workingContent = fs.readFileSync(workingPagePath, "utf8");

// Fix various template literal issues
// Line 84: return \INV-\\;
workingContent = workingContent.replace(
  /return \\INV-\\;/,
  "return `INV-${timestamp}`;"
);

// Line 92: inp.placeholder = \Auto (\)\;
workingContent = workingContent.replace(
  /inp\.placeholder = \\Auto \\(\\)\\;/,
  "inp.placeholder = `Auto (${nextInv})`;"
);

// Line 154: alert(editingId ? \Updated \!\ : \Saved \!\);
workingContent = workingContent.replace(
  /alert\(editingId \? \\Updated \\!\\ : \\Saved \\!\\\);/,
  "alert(editingId ? `Updated!` : `Saved!`);"
);

// Line 301: {editingId ? \Editing \\ : 'New Entry'}
workingContent = workingContent.replace(
  /\{editingId \? \\Editing \\\\ : 'New Entry'\}/,
  "{editingId ? `Editing ${formData.invoiceNo}` : 'New Entry'}"
);

// Line 383-384: className={\ net-box\\}
workingContent = workingContent.replace(
  /className=\{\\ net-box\\\\}/,
  "className={`net-box`}"
);

// Line 434: placeholder={\Auto (\)\}
workingContent = workingContent.replace(
  /placeholder=\{\\Auto \\(\\)\\}/,
  "placeholder={`Auto (${newInvoiceNo})`}"
);

fs.writeFileSync(workingPagePath, workingContent, "utf8");
console.log("Fixed WorkingPage.tsx");

console.log("All files fixed!");
