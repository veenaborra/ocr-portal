import { Document, Packer, Paragraph } from "docx";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function generateDoc(text) {
    const doc = new Document({
        sections: [
            {
                children: [
                    new Paragraph({
                        text: text
                    })
                ]
            }
        ]
    });

    const buffer = await Packer.toBuffer(doc);

      // unique filename per request
    const fileName = `ocr_${Date.now()}.docx`;
    const filePath = path.join(__dirname, "..", "temp", fileName)

    
    fs.writeFileSync(filePath, buffer);

    return filePath;
}
