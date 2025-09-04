Project Overview

This web application allows users to encode and decode text files using the Huffman coding algorithm. Huffman coding is a lossless data compression algorithm that assigns variable-length codes to input characters, with shorter codes assigned to more frequent characters. This results in efficient compression of text data.

## How to Use

1. **Encode a Text File:**

   - Go to the "Encode Text File" section.
   - Click the file input to select a `.txt` file from your computer.
   - Click the "Encode & Download" button.
   - The application will compress the file using Huffman coding and download the encoded file with a `.huf` extension.
   - Compression information such as original size, compressed size, and compression percentage will be displayed.

2. **Decode an Encoded File:**
   - Go to the "Decode Encoded File" section.
   - Click the file input to select a `.huf` file.
   - Click the "Decode & Download" button.
   - The application will decode the file and download the original text file with a `.txt` extension.

## How the Huffman Algorithm Works

- The algorithm first builds a frequency map of all characters in the input text.
- It constructs a binary tree (Huffman tree) where each leaf node represents a character and its frequency.
- The tree is built by repeatedly merging the two nodes with the lowest frequencies until only one node remains (the root).
- Each character is assigned a binary code based on its position in the tree: left edges represent '0' and right edges represent '1'.
- The input text is encoded by replacing each character with its corresponding binary code.
- The encoded data and frequency map are stored together to allow decoding.
- Decoding is done by traversing the Huffman tree according to the bits in the encoded data to retrieve the original characters.

## Technologies Used

- HTML, CSS, and JavaScript for the frontend interface and logic.
- Uses the FileReader API for file handling in the browser.

## License

This project is open source and free to use.
