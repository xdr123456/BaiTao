import FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';

// 工具：图片转 Base64
async function imageToBase64(url) {
  return new Promise((resolve, reject) => {
    let img = new Image();
    img.src = url + "?v=" + Math.random(); // 防缓存;
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      let ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      reject(null)
    };
  });
}

function exportTable(boxid, fileName = '表格') {
  const box = document.querySelector(`#${boxid}`)
  const tables = box.getElementsByTagName('table')
  var xlsxParam = {
    raw: true
  }
  //转换成excel时，使用原始的格式，这样导出的时候数字过长不会变成科学计数法
  let workbook = XLSX.utils.book_new();
  tables.forEach((tableId, index) => {
    let ws = XLSX.utils.table_to_sheet(tableId, xlsxParam);
    XLSX.utils.book_append_sheet(workbook, ws, `sheet${index}`);
  });
  let wbout = XLSX.write(workbook, {
    bookType: 'xlsx',
    bookSST: true,
    type: 'array'
  });
  try {
    FileSaver.saveAs(
      new Blob([wbout], { type: "application/octet-stream;charset-utf-g" }), `${fileName}.xlsx`)
  } catch (e) {
    if (typeof console !== 'undefined') console.log(e, wbout);
  }
  return wbout;
}

// 核心：导出 多个Sheet + 图片
export async function exportTablesToExcel(boxId, fileName = "多Sheet表格.xlsx") {
  const box = document.querySelector(`#${boxId}`);
  const sheetsConfig = box.getElementsByTagName("table");
  // 1. 创建工作簿
  const workbook = new ExcelJS.Workbook();

  // 2. 循环创建每个 Sheet
  for (let index = 0; index < sheetsConfig.length; index++) {
    const table = sheetsConfig[index]
    const sheetName = `sheet${index}`;

    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.columns = [{ width: 12 }, { width: 20 }, { width: 18 }, { width: 18 }];

    const trs = table.querySelectorAll("tr");

    for (let rowIndex = 0; rowIndex < trs.length; rowIndex++) {
      const tds = trs[rowIndex].querySelectorAll("td, th");
      const rowValues = [];
      const images = [];

      for (let colIndex = 0; colIndex < tds.length; colIndex++) {
        const td = tds[colIndex];
        const img = td.querySelector("img");
        
        if (img) {
          // 有图片 → 转为base64
          try {
            const base64  = await imageToBase64(img.src);
            const imgId = workbook.addImage({
              base64: base64,
              extension: "png",
            });
            images.push({ imgId, r: rowIndex, c: colIndex });
          } catch (e) { }
          rowValues.push(""); // 单元格留空
        } else {
          rowValues.push(td.innerText.trim());
        }
      }

      // 加入行
      const row = worksheet.addRow(rowValues);
      row.height = 70;

      // 插入图片
      images.forEach(({ imgId, r, c }) => {
        let w = 60, h = 60
        worksheet.addImage(imgId, {
          // tl: { col: c + 0.1, row: r + 0.1 },
          // br: { col: c + 0.9, row: r + 0.9 },
          // editAs: "oneCell",
          tl: { col: c + 0.2, row: r + 0.2 },
          ext: { width: w, height: h }
        });
      });
    }
  }

  // 3. 生成并下载
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/octet-stream",
  });
  saveAs(blob, `${fileName}.xlsx`);
}