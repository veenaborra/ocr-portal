//splitting words into aksharas i.e telugu letters that users perceive as single letter

const graphemeSegmenter = new Intl.Segmenter("te", {
    granularity: "grapheme"
});

export default function getTextStats(text) {
    if (!text || text.trim().length === 0) {
        return {
            words: 0,
            sentences: 0,
            characters: 0,
            avgWordLength: 0
        };
    }

    // Characters (Unicode count – required by problem statement)
    const characters = text.length;

   
    const words = text
        .trim()
        .split(/\s+/)
        .filter(w => w.length > 0);

   
    const sentences = text
        .split(/[.!?।]+/)
        .filter(s => s.trim().length > 0);

    // Linguistic letter count (aksharas)
    const totalWordLength = words.reduce((sum, word) => {
        return sum + [...graphemeSegmenter.segment(word)].length;
    }, 0);

    const avgWordLength =
        words.length > 0
            ? (totalWordLength / words.length).toFixed(2)
            : 0;

    return {
        words: words.length,
        sentences: sentences.length,
        characters,
        avgWordLength
    };
}
