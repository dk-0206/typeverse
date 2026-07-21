// ============================================
// TypeVerse — Typing Engine (No ES6 Modules)
// Core typing logic for character-by-character tracking
// ============================================

var TypingEngine = (function() {
  function TypingEngine() {
    this.reset();
  }

  TypingEngine.prototype.reset = function() {
    this.text = '';
    this.chars = [];
    this.currentIndex = 0;
    this.startTime = null;
    this.endTime = null;
    this.isRunning = false;
    this.isComplete = false;
    this.errors = 0;
    this.totalKeystrokes = 0;
    this.errorMap = {};
    this.wpmHistory = [];
    this.lastWPMUpdate = 0;
    this.callbacks = {};
  };

  TypingEngine.prototype.on = function(event, callback) {
    if (!this.callbacks[event]) this.callbacks[event] = [];
    this.callbacks[event].push(callback);
  };

  TypingEngine.prototype.emit = function(event, data) {
    (this.callbacks[event] || []).forEach(function(cb) { cb(data); });
  };

  TypingEngine.prototype.setText = function(text) {
    this.reset();
    this.text = text;
    this.chars = text.split('').map(function(char, i) {
      return {
        char: char,
        index: i,
        status: 'pending'
      };
    });
  };

  TypingEngine.prototype.handleInput = function(inputChar) {
    if (this.isComplete) return;

    if (!this.isRunning) {
      this.isRunning = true;
      this.startTime = Date.now();
      this.emit('start');
    }

    if (this.currentIndex >= this.chars.length) return;

    this.totalKeystrokes++;
    var expected = this.chars[this.currentIndex];

    if (inputChar === expected.char) {
      expected.status = 'correct';
    } else {
      expected.status = 'incorrect';
      this.errors++;
      var key = expected.char.toLowerCase();
      this.errorMap[key] = (this.errorMap[key] || 0) + 1;
    }

    this.currentIndex++;

    var now = Date.now();
    if (now - this.lastWPMUpdate >= 500) {
      this.wpmHistory.push({
        time: (now - this.startTime) / 1000,
        wpm: this.getCurrentWPM()
      });
      this.lastWPMUpdate = now;
    }

    this.emit('update', this.getState());

    if (this.currentIndex >= this.chars.length) {
      this.complete();
    }
  };

  TypingEngine.prototype.handleBackspace = function() {
    if (this.currentIndex > 0 && this.isRunning && !this.isComplete) {
      this.currentIndex--;
      this.chars[this.currentIndex].status = 'pending';
      this.emit('update', this.getState());
    }
  };

  TypingEngine.prototype.complete = function() {
    this.isComplete = true;
    this.isRunning = false;
    this.endTime = Date.now();

    this.wpmHistory.push({
      time: (this.endTime - this.startTime) / 1000,
      wpm: this.getCurrentWPM()
    });

    this.emit('complete', this.getResults());
  };

  TypingEngine.prototype.forceComplete = function() {
    if (this.isRunning) {
      this.complete();
    }
  };

  TypingEngine.prototype.getCurrentWPM = function() {
    if (!this.startTime) return 0;
    var elapsed = (Date.now() - this.startTime) / 1000 / 60;
    if (elapsed === 0) return 0;
    var correctChars = this.chars.filter(function(c) { return c.status === 'correct'; }).length;
    return Math.round((correctChars / 5) / elapsed);
  };

  TypingEngine.prototype.getAccuracy = function() {
    if (this.totalKeystrokes === 0) return 100;
    return Math.round(((this.totalKeystrokes - this.errors) / this.totalKeystrokes) * 1000) / 10;
  };

  TypingEngine.prototype.getProgress = function() {
    if (this.chars.length === 0) return 0;
    return Math.round((this.currentIndex / this.chars.length) * 100);
  };

  TypingEngine.prototype.getElapsedTime = function() {
    if (!this.startTime) return 0;
    var end = this.endTime || Date.now();
    return Math.round((end - this.startTime) / 1000);
  };

  TypingEngine.prototype.getState = function() {
    return {
      chars: this.chars,
      currentIndex: this.currentIndex,
      wpm: this.getCurrentWPM(),
      accuracy: this.getAccuracy(),
      errors: this.errors,
      progress: this.getProgress(),
      elapsed: this.getElapsedTime(),
      isRunning: this.isRunning,
      isComplete: this.isComplete
    };
  };

  TypingEngine.prototype.getResults = function() {
    var duration = this.getElapsedTime();
    return {
      wpm: this.getCurrentWPM(),
      accuracy: this.getAccuracy(),
      errors: this.errors,
      totalChars: this.chars.length,
      correctChars: this.chars.filter(function(c) { return c.status === 'correct'; }).length,
      incorrectChars: this.chars.filter(function(c) { return c.status === 'incorrect'; }).length,
      duration: duration,
      errorMap: JSON.parse(JSON.stringify(this.errorMap)),
      wpmHistory: this.wpmHistory.slice(),
      timestamp: new Date().toISOString()
    };
  };

  return TypingEngine;
})();
