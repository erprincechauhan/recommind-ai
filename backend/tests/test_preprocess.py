# recommind-ai/backend/tests/test_preprocess.py

import pytest
from backend.engine.preprocess import (
    lemmatize_word, 
    preprocess_text, 
    build_composite_document
)

def test_lemmatize_word():
    # Test plural exceptions and rules
    assert lemmatize_word("algorithms") == "algorithm"
    assert lemmatize_word("libraries") == "library"
    assert lemmatize_word("classes") == "class"
    
    # Test verb ending rules
    assert lemmatize_word("coding") == "code"
    assert lemmatize_word("automating") == "automate"
    assert lemmatize_word("learned") == "learn"
    assert lemmatize_word("applied") == "apply"
    
    # Test un-stemmed words remain intact
    assert lemmatize_word("python") == "python"

def test_preprocess_text():
    # Test basic lowercasing and punctuation stripping
    raw_text = "I am learning Python 3! It's fun."
    processed = preprocess_text(raw_text)
    # Stopwords like "i", "am", "it", "s" should be removed, leaving "python" and "fun"
    assert "python" in processed
    assert "fun" in processed
    assert "learning" not in processed  # domain noise stopword

    # Test synonym mapping
    raw_synonym = "This is a CV and NLP application using JS."
    processed_syn = preprocess_text(raw_synonym)
    # cv -> computer vision
    # nlp -> natural language processing
    # js -> javascript
    assert "computer" in processed_syn
    assert "vision" in processed_syn
    assert "natural" in processed_syn
    assert "language" in processed_syn
    assert "process" in processed_syn  # lemmatized from processing
    assert "javascript" in processed_syn

def test_build_composite_document():
    tags = ["python", "automation"]
    category = "Automation"
    title = "Automate Python"
    description = "A book about automation."
    
    doc = build_composite_document(tags, category, title, description)
    # Check that tags are repeated 3 times
    assert doc.count("python") >= 3
    # Check that category is repeated 2 times
    assert doc.count("Automation") >= 2
    # Check that title is repeated 2 times
    assert doc.count("Automate Python") >= 2
    # Check description exists
    assert "A book about automation." in doc
