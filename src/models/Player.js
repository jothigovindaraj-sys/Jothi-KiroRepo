class Player {
    constructor(id, name, isAI = false, difficulty = null) {
        if (!id || (id !== 1 && id !== 2)) {
            throw new Error("Player id must be 1 or 2");
        }
        
        this.id = id;
        this.name = name || `Player ${id}`;
        this.isAI = isAI;
        this.difficulty = difficulty;
        
        if (isAI && !difficulty) {
            this.difficulty = 'easy';
        }
        
        if (isAI && difficulty && !['easy', 'hard'].includes(difficulty)) {
            throw new Error("AI difficulty must be 'easy' or 'hard'");
        }
    }

    getId() {
        return this.id;
    }

    getName() {
        return this.name;
    }

    getIsAI() {
        return this.isAI;
    }

    getDifficulty() {
        return this.difficulty;
    }

    isHuman() {
        return !this.isAI;
    }

    toString() {
        if (this.isAI) {
            return `${this.name} (AI - ${this.difficulty})`;
        }
        return this.name;
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = Player;
}
