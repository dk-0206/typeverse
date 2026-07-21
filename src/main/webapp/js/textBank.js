// ============================================
// TypeVerse — Text Bank (No ES6 Modules)
// Curated typing paragraphs for all modes
// ============================================

var textBank = {
  easy: [
    "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is perfect for warming up your typing skills. Practice makes perfect when it comes to building muscle memory for fast and accurate typing.",
    "A good morning starts with a warm cup of coffee and a clear mind. The sun rises slowly over the horizon and paints the sky in shades of gold and orange. Birds begin to sing their morning songs as the world comes alive.",
    "Learning to type faster is a valuable skill that can save you hours of time every week. Focus on accuracy first and speed will follow naturally. Keep your fingers on the home row and try not to look at the keyboard.",
    "The rain fell softly on the old tin roof creating a gentle rhythm that filled the entire house. She sat by the window watching the droplets race each other down the glass pane while sipping her hot chocolate.",
    "Technology continues to change the way we live and work. Computers and smartphones have become essential tools in our daily lives. The internet connects people from all over the world and makes information available at our fingertips.",
    "Reading books is one of the best ways to improve your vocabulary and writing skills. Whether you prefer fiction or nonfiction there is always something new to learn from a good book. Make reading a daily habit.",
    "The garden was full of bright flowers that danced in the gentle breeze. Bees buzzed from one bloom to another collecting nectar while butterflies floated lazily through the warm summer air. It was a perfect afternoon.",
    "Music has the power to change your mood in an instant. A fast beat can make you feel energized while a slow melody can help you relax. Many people find that listening to music helps them focus better while working."
  ],

  medium: [
    "The importance of time management cannot be overstated in today's fast-paced world. Effective planning and prioritization allow individuals to accomplish their goals while maintaining a healthy work-life balance. Setting clear objectives and breaking them down into smaller, manageable tasks is the key to productivity.",
    "Climate change represents one of the greatest challenges facing humanity in the twenty-first century. Rising global temperatures, melting ice caps, and increasingly severe weather patterns demand immediate action from governments, corporations, and individuals alike. Sustainable practices must become the norm rather than the exception.",
    "The development of artificial intelligence has sparked intense debate about the future of work and human creativity. While some fear that machines will replace human workers, others argue that AI will create new opportunities and enhance our capabilities. Finding the right balance between automation and human involvement is crucial.",
    "Education systems around the world are undergoing significant transformation. Traditional classroom-based learning is being supplemented and sometimes replaced by online platforms, interactive technologies, and personalized learning experiences. The challenge lies in ensuring equal access to quality education for all students regardless of their background.",
    "Physical exercise plays a crucial role in maintaining both mental and physical health. Regular activity reduces the risk of chronic diseases, improves mood, and boosts cognitive function. Experts recommend at least thirty minutes of moderate exercise five days a week for optimal health benefits.",
    "The history of space exploration is filled with remarkable achievements and heart-breaking setbacks. From the first satellite launch to landing humans on the Moon, each milestone has pushed the boundaries of what we thought possible. Today, private companies are joining the race to explore beyond our planet."
  ],

  hard: [
    "Quantum computing represents a paradigm shift in computational capability, leveraging principles of quantum mechanics—specifically superposition and entanglement—to process information in fundamentally different ways than classical computers. While still in its nascent stages, this technology promises to revolutionize fields ranging from cryptography to pharmaceutical development, potentially solving problems that would take traditional supercomputers millennia to compute.",
    "The philosophical implications of consciousness remain one of the most profound unsolved mysteries in modern science. Despite significant advances in neuroscience and cognitive psychology, researchers continue to grapple with the so-called \"hard problem\" of consciousness: explaining why and how subjective experience arises from physical processes in the brain. This question intersects with metaphysics, epistemology, and ethics in complex ways.",
    "Macroeconomic policy decisions involve intricate trade-offs between competing objectives such as price stability, full employment, and sustainable economic growth. Central banks utilize sophisticated monetary instruments—including interest rate adjustments, quantitative easing, and forward guidance—to navigate these challenges. The effectiveness of these tools, however, depends on numerous factors including market expectations, global economic conditions, and the structural characteristics of the domestic economy.",
    "The biodiversity crisis unfolding across Earth's ecosystems represents an existential threat that demands comprehensive, coordinated international response. Species extinction rates currently exceed background levels by approximately one thousand times, driven primarily by habitat destruction, overexploitation, pollution, invasive species, and climate change. Conservation strategies must simultaneously address immediate preservation needs while transforming the underlying economic and social systems that perpetuate ecological degradation."
  ],

  ssc: [
    "The Government of India has launched several ambitious programs aimed at accelerating economic development and improving the quality of life for its citizens. These initiatives encompass diverse areas including digital infrastructure, renewable energy, skill development, and financial inclusion. The Make in India campaign, for example, seeks to transform the country into a global manufacturing hub by simplifying business regulations and investing in critical infrastructure.",
    "The Constitution of India, adopted on November 26, 1949, is the longest written constitution of any sovereign country in the world. It provides for a parliamentary system of government that is federal in structure with certain unitary features. The Constitution establishes fundamental rights, directive principles of state policy, and fundamental duties that together form the framework for governance and the relationship between the state and its citizens.",
    "The Indian economy has undergone significant transformation since the liberalization reforms of 1991. The transition from a closed, centrally planned economy to an open market economy has resulted in rapid GDP growth, increased foreign direct investment, and the emergence of a robust services sector. Information technology, telecommunications, and business process outsourcing have become major contributors to national income and employment generation.",
    "Public administration in India operates through a complex multi-tiered system that includes the central government, state governments, and local self-governing bodies. The Indian Administrative Service, Indian Police Service, and Indian Revenue Service form the backbone of the civil services that implement government policies at various levels. Efficient and transparent governance is essential for achieving the objectives of inclusive development and social justice.",
    "Environmental protection has become a critical priority for the Government of India in recent years. The National Action Plan on Climate Change outlines eight national missions focusing on solar energy, enhanced energy efficiency, sustainable habitat, water conservation, sustaining the Himalayan ecosystem, creating a green India, sustainable agriculture, and strategic knowledge for climate change. These missions aim to balance economic development with environmental sustainability.",
    "The Supreme Court of India, established on January 28, 1950, serves as the highest judicial authority and the final court of appeal in the country. It plays a pivotal role in interpreting the Constitution, protecting fundamental rights, and settling disputes between the central and state governments. The principle of judicial review empowers the court to examine the constitutional validity of legislative enactments and executive actions."
  ]
};

function getRandomText(difficulty) {
  difficulty = difficulty || 'medium';
  var texts = textBank[difficulty] || textBank.medium;
  return texts[Math.floor(Math.random() * texts.length)];
}

function getSSCText() {
  return textBank.ssc[Math.floor(Math.random() * textBank.ssc.length)];
}

function getDailyChallenge() {
  var today = new Date();
  var seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  var allTexts = textBank.medium.concat(textBank.hard);
  var index = seed % allTexts.length;
  var targetWPM = 40 + (seed % 40);

  return {
    text: allTexts[index],
    targetWPM: targetWPM,
    date: today.toISOString().split('T')[0]
  };
}
