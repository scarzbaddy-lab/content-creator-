import React, { useState } from 'react';

export default function ContentRepurposingAgent() {
    const [blogPost, setBlogPost] = useState('');
    const [contentPieces, setContentPieces] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [copiedIndex, setCopiedIndex] = useState(null);
    
    const [options, setOptions] = useState({
        numPieces: 5,
        contentTypes: {
            instagram: true,
            twitter: true,
            linkedin: false,
            carousel: false,
            email: false
        }
    });

    const handleGenerate = async () => {
        if (!blogPost.trim()) return;
        
        setIsGenerating(true);
        setContentPieces([]);

        const selectedTypes = Object.entries(options.contentTypes)
            .filter(([_, enabled]) => enabled)
            .map(([type, _]) => type);

        const prompt = `You are a content repurposing specialist helping Scar transform their long-form blog content into shareable social media pieces.

VOICE & STYLE REQUIREMENTS:
- Direct, unfiltered language that validates difficult experiences
- PhD in lived experience tone - earned authority through surviving, not studying
- No clinical jargon or therapy-speak
- Grounded, emotionally intelligent with occasional dark humor
- "Turn scars into mirrors" philosophy
- Speak to people who've lived through impact, not textbooks

CONTENT TYPES TO CREATE:
${selectedTypes.map(type => {
    switch(type) {
        case 'instagram':
            return '- Instagram post (max 2200 chars, hook in first line, include line breaks for readability)';
        case 'twitter':
            return '- Twitter/X thread (3-5 tweets, each under 280 chars, numbered)';
        case 'linkedin':
            return '- LinkedIn post (professional but authentic, 1300-1500 chars, paragraph format)';
        case 'carousel':
            return '- Instagram carousel slide text (10 slides, each 50-80 chars, punchy insights)';
        case 'email':
            return '- Email newsletter excerpt (300-400 words, conversational, one clear takeaway)';
        default:
            return '';
    }
}).join('\n')}

ORIGINAL BLOG POST:
${blogPost}

Generate ${options.numPieces} diverse content pieces from this blog post. Each piece should:
1. Extract one powerful insight or angle from the original
2. Maintain Scar's distinctive voice (direct, validating, earned authority)
3. Stand alone as complete content
4. Be platform-appropriate in length and format
5. Lead with impact - hook readers immediately
6. Avoid generic therapy language or platitudes

Return ONLY valid JSON in this EXACT format with NO other text:
{
  "pieces": [
    {
      "type": "instagram" | "twitter" | "linkedin" | "carousel" | "email",
      "content": "the actual post text here"
    }
  ]
}

CRITICAL: Your response must be ONLY the JSON object. Do not include any explanations, markdown formatting, or text outside the JSON structure.`;

        try {
            const response = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "claude-sonnet-4-20250514",
                    max_tokens: 4000,
                    messages: [
                        { role: "user", content: prompt }
                    ]
                })
            });

            const data = await response.json();
            let responseText = data.content[0].text;
            
            responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            
            const result = JSON.parse(responseText);
            setContentPieces(result.pieces);
        } catch (error) {
            console.error("Error generating content:", error);
            alert("Error generating content. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopy = (content, index) => {
        navigator.clipboard.writeText(content);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const getTypeLabel = (type) => {
        const labels = {
            instagram: 'Instagram Post',
            twitter: 'Twitter Thread',
            linkedin: 'LinkedIn Post',
            carousel: 'Carousel Slides',
            email: 'Email Excerpt'
        };
        return labels[type] || type;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-gray-100 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12 pt-8">
                    <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Content Repurposing Agent
                    </h1>
                    <p className="text-gray-400 text-lg">Transform long-form blog posts into shareable content pieces</p>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Input Section */}
                    <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10">
                        <h2 className="text-2xl font-bold mb-6 text-purple-400">Your Blog Post</h2>
                        
                        <textarea
                            className="w-full min-h-[300px] bg-black/30 border border-white/20 rounded-lg p-4 text-gray-100 mb-6 focus:outline-none focus:border-purple-500 resize-y"
                            placeholder="Paste your full blog post here..."
                            value={blogPost}
                            onChange={(e) => setBlogPost(e.target.value)}
                        />

                        <div className="space-y-6 mb-6">
                            <div>
                                <label className="block text-gray-300 mb-2 font-medium">Number of pieces to generate</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    className="w-full bg-black/30 border border-white/20 rounded-lg p-3 text-gray-100"
                                    value={options.numPieces}
                                    onChange={(e) => setOptions({...options, numPieces: parseInt(e.target.value)})}
                                />
                            </div>

                            <div>
                                <label className="block text-gray-300 mb-3 font-medium">Content Types</label>
                                <div className="flex flex-wrap gap-4">
                                    {Object.entries(options.contentTypes).map(([type, checked]) => (
                                        <label key={type} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 cursor-pointer"
                                                checked={checked}
                                                onChange={(e) => setOptions({
                                                    ...options,
                                                    contentTypes: {...options.contentTypes, [type]: e.target.checked}
                                                })}
                                            />
                                            <span className="capitalize text-gray-300">{type}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={handleGenerate}
                            disabled={isGenerating || !blogPost.trim() || !Object.values(options.contentTypes).some(v => v)}
                        >
                            {isGenerating ? 'Generating...' : 'Generate Content Pieces'}
                        </button>
                    </div>

                    {/* Output Section */}
                    <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10">
                        <h2 className="text-2xl font-bold mb-6 text-purple-400">Generated Content</h2>
                        
                        {isGenerating && (
                            <div className="text-center py-16">
                                <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-gray-400">Crafting your content pieces...</p>
                            </div>
                        )}

                        {!isGenerating && contentPieces.length === 0 && (
                            <div className="text-center py-16">
                                <div className="text-6xl mb-4 opacity-30">✨</div>
                                <p className="text-gray-400">Your repurposed content will appear here</p>
                            </div>
                        )}

                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                            {contentPieces.map((piece, index) => (
                                <div key={index} className="bg-black/30 rounded-xl p-5 border-l-4 border-purple-500">
                                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
                                        <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                            {getTypeLabel(piece.type)}
                                        </span>
                                        <button
                                            className={`px-4 py-1 rounded-md text-sm font-medium transition-all ${
                                                copiedIndex === index 
                                                    ? 'bg-green-600/20 text-green-400 border border-green-400' 
                                                    : 'bg-purple-600/20 text-purple-400 border border-purple-400 hover:bg-purple-600/30'
                                            }`}
                                            onClick={() => handleCopy(piece.content, index)}
                                        >
                                            {copiedIndex === index ? '✓ Copied' : 'Copy'}
                                        </button>
                                    </div>
                                    <div className="text-gray-200 whitespace-pre-wrap leading-relaxed">
                                        {piece.content}
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-white/10 text-gray-400 text-sm">
                                        {piece.content.length} characters
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}