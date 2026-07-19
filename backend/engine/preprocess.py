# recommind-ai/backend/engine/preprocess.py

import re
from typing import List

# Standard English stopwords + domain-generic noise words
STOPWORDS = {
    # Standard English
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "arent", 
    "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", 
    "cant", "cannot", "could", "couldnt", "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", 
    "during", "each", "few", "for", "from", "further", "had", "hadnt", "has", "hasnt", "have", "havent", 
    "having", "he", "hed", "hell", "hes", "her", "here", "heres", "hers", "herself", "him", "himself", 
    "his", "how", "hows", "i", "id", "ill", "im", "ive", "if", "in", "into", "is", "isnt", "it", "its", 
    "itself", "lets", "me", "more", "most", "mustnt", "my", "myself", "no", "nor", "not", "of", "off", 
    "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", 
    "same", "shant", "she", "shed", "shell", "shes", "should", "shouldnt", "so", "some", "such", "than", 
    "that", "thats", "the", "their", "theirs", "them", "themselves", "then", "there", "theres", "these", 
    "they", "theyd", "theyll", "theyre", "theyve", "this", "those", "through", "to", "too", "under", 
    "until", "up", "very", "was", "wasnt", "we", "wed", "well", "were", "weve", "werent", "what", "whats", 
    "when", "whens", "where", "wheres", "which", "while", "who", "whos", "whom", "why", "whys", "with", 
    "wont", "would", "wouldnt", "you", "youd", "youll", "youre", "youve", "your", "yours", "yourself", 
    "yourselves",
    # Domain-generic noise words (from §5.0 step 4)
    "course", "learn", "guide", "introduction", "tutorial", "learning", "teach", "teaches", "class", 
    "classes", "book", "documentation", "platform", "platforms", "website", "websites", "online", 
    "interactive", "comprehensive"
}

# Synonym mapping dictionary
SYNONYMS = {
    "js": "javascript",
    "ts": "typescript",
    "ai": "artificial intelligence",
    "ml": "machine learning",
    "nlp": "natural language processing",
    "cv": "computer vision",
    "db": "database",
    "algo": "algorithm",
    "algos": "algorithm",
    "algorithms": "algorithm"
}

# Common lemmatization exceptions
LEMMAS_EXCEPTIONS = {
    "algorithms": "algorithm",
    "fundamentals": "fundamental",
    "structures": "structure",
    "programming": "program",
    "running": "run",
    "testing": "test",
    "databases": "database",
    "libraries": "library",
    "applications": "application",
    "practices": "practice",
    "systems": "system",
    "methods": "method",
    "languages": "language",
    "tutorials": "tutorial",
    "books": "book",
    "courses": "course",
    "guides": "guide",
    "networks": "network",
    "specialization": "specialize",
    "specializations": "specialize",
    "coding": "code"
}

def lemmatize_word(word: str) -> str:
    """
    Lightweight rule-based lemmatizer to reduce words to their base form.
    Does not require external dictionary files or NLTK downloads.
    """
    word = word.lower()
    if word in LEMMAS_EXCEPTIONS:
        return LEMMAS_EXCEPTIONS[word]
    
    # Plural rules - only apply to words longer than 2 characters
    if word.endswith("sses"):
        return word[:-2]
    if word.endswith("ies"):
        return word[:-3] + "y"
    if word.endswith("s") and len(word) > 2 and not word.endswith("ss") and not word.endswith("is") and not word.endswith("us") and not word.endswith("as"):
        return word[:-1]
    
    # Verb endings
    if word.endswith("ing") and len(word) > 5:
        # e.g., coding -> code, automating -> automate, training -> train
        base = word[:-3]
        if base.endswith("at"):  # automating -> automate
            return base + "e"
        if base.endswith("bl"):  # doubling -> double
            return base + "e"
        return base
    
    if word.endswith("ed") and len(word) > 4:
        # e.g., learned -> learn, applied -> apply
        base = word[:-2]
        if base.endswith("i"):
            return base[:-1] + "y"
        return base
        
    return word

def preprocess_text(text: str) -> str:
    """
    Complete Stage 3 preprocessing pipeline:
    1. Lowercasing
    2. Text cleaning (stripping punctuation/symbols)
    3. Tokenization
    4. Stopword removal (standard + domain noise)
    5. Lemmatization & Synonym mapping
    """
    if not text:
        return ""
        
    # Lowercase
    text = text.lower()
    
    # Remove HTML tags if any
    text = re.sub(r"<[^>]+>", " ", text)
    
    # Clean punctuation and symbols, keep alphanumeric and spaces
    text = re.sub(r"[^\w\s\-]", " ", text)
    # Replace hyphens with spaces to tokenize words like multi-select
    text = text.replace("-", " ")
    
    # Tokenize by whitespace
    tokens = text.split()
    
    processed_tokens = []
    for token in tokens:
        # Clean any leading/trailing digits or underscores if desired, but keep standard alphanumeric
        token = token.strip("_")
        
        # Stopword check
        if token in STOPWORDS or len(token) <= 1:
            continue
            
        # Synonym mapping (on raw token first)
        if token in SYNONYMS:
            syn_words = SYNONYMS[token].split()
            for sw in syn_words:
                sw_lemma = lemmatize_word(sw)
                if sw_lemma not in STOPWORDS and len(sw_lemma) > 1:
                    processed_tokens.append(sw_lemma)
            continue
            
        # Apply lemmatization
        lemma = lemmatize_word(token)
        
        # Synonym mapping (on lemma second)
        if lemma in SYNONYMS:
            syn_words = SYNONYMS[lemma].split()
            for sw in syn_words:
                sw_lemma = lemmatize_word(sw)
                if sw_lemma not in STOPWORDS and len(sw_lemma) > 1:
                    processed_tokens.append(sw_lemma)
            continue
            
        if lemma in STOPWORDS or len(lemma) <= 1:
            continue
            
        processed_tokens.append(lemma)
        
    return " ".join(processed_tokens)

def build_composite_document(tags: List[str], category: str, title: str, description: str) -> str:
    """
    SAD §5.1 Composite Document Strategy:
    document = (tags * 3) + (category * 2) + (title * 2) + (description * 1)
    """
    tags_str = " ".join(tags)
    
    parts = []
    # Tags repeated 3 times
    parts.append((tags_str + " ") * 3)
    # Category repeated 2 times
    parts.append((category + " ") * 2)
    # Title repeated 2 times
    parts.append((title + " ") * 2)
    # Description repeated 1 time
    parts.append(description)
    
    return " ".join(parts)
