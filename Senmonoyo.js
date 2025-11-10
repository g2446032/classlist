const DATA_TYPES = {
  区分: "string",
  授業科目名: "string",
  必修・選択必修・選択: "category",
  単位数: "number",
  受講開始可能学年: "category",
  前期・後期: "category",
};

const DISPLAIES_FOR_SP = {
  区分: "secondary",
  授業科目名: "primary",
  必修・選択必修・選択: "secondary",
  単位数: "secondary",
  受講開始可能学年: "secondary",
  前期・後期: "secondary",
};

const CATEGORY_COLORS = {
    "前期・後期": {
        "前期": "#fce4ec", 
        "後期": "#e1f5fe", 
    },
    "受講開始可能学年": {
       "1年":"#e9f7f9",
       "2年":"#d4e9ec",
       "3年":"#b2d4db",
       "4年":"#8fbac4",
    }
};

document.addEventListener("DOMContentLoaded", function () {
  fetch("./Senmonoyo.csv") 
    .then(response => response.text())
    .then(function (data) {
      const records = parseCSV(data); 

      const { numeralColumns, categoricalColumns } = calculateStats(records);
      
      const elements = createTableContents(records); 
      const master = document.getElementById("master"); 
      const table = master.querySelector("table");
      
      table.append(...elements); 

      const input = master.querySelector("#input"); 
      
      if (input) {
        input.addEventListener("input", function () {
          const keyword = input.value; 
          
          const tbody = table.querySelector("tbody");

          while (tbody.firstChild) {
            tbody.removeChild(tbody.firstChild);
          }

          createTableBodyRows(tbody, records, keyword, numeralColumns, categoricalColumns); 
        });
      }
    });
});

function parseCSV(data) {
  const rows = data.split("\n");
  const headers = rows[0].split(",").map((value) => value.trim());
  const records = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i].trim();

    if (row === "") {
      continue; 
    }

    const values = row.split(",");
    
    if (values.length !== headers.length) {
        continue;
    }

    let record = {};
    for (let j = 0; j < headers.length; j++) {
      record[headers[j]] = values[j].trim();
    }
    records.push(record);
 }

  return records; 
}

function calculateStats(records) {
    const numeralColumns = {};
    const categoricalColumns = {};
    
    for (const key in DATA_TYPES) {
        if (DATA_TYPES[key] === "number") {
            const nums = records.map((record) => Number(record[key]));
            numeralColumns[key] = {
                max: Math.max(...nums),
                min: Math.min(...nums),
            };
        }
        if (DATA_TYPES[key] === "category") {
            categoricalColumns[key] = Array.from(
                new Set(records.map((record) => record[key]))
            );
        }
    }
    return { numeralColumns, categoricalColumns };
}


function createTableContents(records) {
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (let key in records[0]) {
    const th = document.createElement("th");
    th.textContent = key;
    th.dataset.type = DATA_TYPES[key]; 
    th.dataset.spDisplay = DISPLAIES_FOR_SP[key];
    headerRow.append(th);
  }
  thead.append(headerRow);
  
  const tbody = document.createElement("tbody");
  const { numeralColumns, categoricalColumns } = calculateStats(records);
  createTableBodyRows(tbody, records, undefined, numeralColumns, categoricalColumns); 

  return [thead, tbody];
}

function createTableBodyRows(tbody, records, keyword, numeralColumns, categoricalColumns) {
  const lowerKeyword = keyword ? keyword.toLowerCase() : '';
  
  for (let record of records) {
    const tr = document.createElement("tr");
    

    if (keyword) {
      let isMatch = false; 
      for (const key in record) {
        if (record[key] && record[key].toLowerCase().includes(lowerKeyword)) {
          isMatch = true; 
          break; 
        }
      }
      if (!isMatch) {
        continue;
      }
    }
    
    for (let key in record) {
      const td = document.createElement("td");
      td.dataset.spDisplay = DISPLAIES_FOR_SP[key]; 
      const text = record[key];

      if (keyword) {
        const regexp = new RegExp(keyword, "gi"); 
        const replacedText = text.replace(regexp, (match) => {
          return `<mark>${match}</mark>`;
        });
        td.innerHTML = replacedText; 
      } else {
        td.textContent = text; 
      }

      
      if (DATA_TYPES[key] === "category") {
        const column = categoricalColumns[key];
        const columnColors = CATEGORY_COLORS[key];
        if (columnColors && columnColors[text]) {
          td.style.backgroundColor = columnColors[text];
        }
      }
      
      tr.append(td); 
    }
    
    tbody.append(tr); 
  }
}