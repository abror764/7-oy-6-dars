import { Injectable, OnModuleInit } from '@nestjs/common';
import TelegramBot from 'node-telegram-bot-api';
import * as dotenv from 'dotenv';

dotenv.config();

interface Question {
    a: number;
    b: number;
    op: string;
    question: string;
    answer: number;
}

interface SessionData {
    questions: Question[];
    index: number;
    correct: number;
    wrong: number;
}

const ops = ['+', '-', '*', '/'];

@Injectable()
export class BotService implements OnModuleInit {
    private bot: TelegramBot;
    private sessions: Record<number, SessionData> = {};

    onModuleInit() {
        const token = process.env.BOT_TOKEN;
        if (!token) throw new Error('BOT_TOKEN .env faylda aniqlanmagan!');

        this.bot = new TelegramBot(token, { polling: true });

        this.bot.onText(/\/start/, (msg) => this.handleStart(msg.chat.id));

        this.bot.on('message', (msg) => this.handleMessage(msg.chat.id, msg.text));
    }

    private async handleStart(chatId: number) {
        await this.bot.sendMessage(
            chatId,
            'Assalomu alaykum! Matematik testga tayyormisiz?\nBoshlash uchun /test yozing'
        );

        this.bot.onText(/\/test/, () => this.startTest(chatId));
    }

    private startTest(chatId: number) {
        this.sessions[chatId] = {
            questions: this.generateQuestions(),
            index: 0,
            correct: 0,
            wrong: 0,
        };
        this.sendNext(chatId);
    }

    private generateQuestions(): Question[] {
        const arr: Question[] = [];
        for (let i = 0; i < 10; i++) {
            const a = Math.floor(Math.random() * 20) + 1;
            const b = Math.floor(Math.random() * 20) + 1;
            const op = ops[Math.floor(Math.random() * ops.length)];
            let answer = 0;
            switch (op) {
                case '+': answer = a + b; break;
                case '-': answer = a - b; break;
                case '*': answer = a * b; break;
                case '/': answer = Math.floor(a / b); break;
            }
            arr.push({ a, b, op, question: `${a} ${op} ${b} = ?`, answer });
        }
        return arr;
    }

    private async sendNext(chatId: number) {
        const session = this.sessions[chatId];
        if (!session) return;

        if (session.index >= 10) {
            await this.bot.sendMessage(
                chatId,
                `Test tugadi!\n Togri: ${session.correct}\n Xato: ${session.wrong}`
            );
            return;
        }

        const q = session.questions[session.index];
        await this.bot.sendMessage(chatId, `Savol ${session.index + 1}/10:\n${q.question}`);
    }

    private async handleMessage(chatId: number, text?: string) {
        if (!text) return;
        const session = this.sessions[chatId];
        if (!session) return;

        const userAnswer = Number(text);
        const q = session.questions[session.index];

        if (userAnswer === q.answer) session.correct++;
        else session.wrong++;

        session.index++;
        this.sendNext(chatId);
    }
}
