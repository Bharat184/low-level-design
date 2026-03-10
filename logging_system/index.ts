class Logger {
    static instance: Logger | null = null;

    private mediums: Medium[] = [];
    
    constructor() {
        if (Logger.instance) {
            return Logger.instance;
        }
        Logger.instance = this;
    }

    addMedium(medium: Medium): void {
        this.mediums.push(medium);
    }

    append(log: Log): void {
        for (const medium of this.mediums) {
            medium.save(log);
        }
    }
}

enum LogLevel {
    INFO = "INFO",
    DEBUG = "DEBUG",
    WARNING = "WARNING",
    FATAL = "FATAL"
}

abstract class Log {
    private message: string;
    private timestamp: string;
    private logLevel: string;
    constructor(message: string, timestamp: string, logLevel: string) {
        this.message = message;
        this.timestamp = timestamp;
        this.logLevel = logLevel;
    }

    getLogData(): string {
        return `${this.message} - ${this.timestamp} - ${this.logLevel}`;
    }

}

class InfoLog extends Log {
    constructor(message: string) {
        super(message, (new Date()).toLocaleString(), LogLevel.INFO);
    }
}

class FatalLog extends Log {
    constructor(message: string) {
        super(message, (new Date()).toLocaleString(), LogLevel.FATAL);
    }
}

abstract class Medium {
    abstract save(log: Log): boolean;
}

class SaveToDB extends Medium {
    save(log: Log): boolean {
        console.log("Saving to DB");
        console.log(log.getLogData());
        return true;
    }
}

class SaveToFile extends Medium {
    save(log: Log): boolean {
        console.log("Saving to File");
        console.log(log.getLogData());
        return true;
    }
}


let logger = new Logger();

logger.addMedium(new SaveToDB());
logger.addMedium(new SaveToFile());


let l1 =new InfoLog('Info message');

logger.append(l1);