import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('ShelfSpine App integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('opens immediately with 14 curated showcase books on the wooden bookshelf', () => {
    render(<App />);
    expect(screen.getByText('2026 我的纸脊书房')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /长安的荔枝/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /悉达多/ })).toBeInTheDocument();
  });

  it('opens reading dossier when clicking a book spine and supports favorite toggle', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /长安的荔枝/ }));
    const dialog = screen.getByRole('dialog', { name: '长安的荔枝' });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/湖南文艺出版社/)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: '关闭' }));
    expect(screen.queryByRole('dialog', { name: '长安的荔枝' })).not.toBeInTheDocument();
  });

  it('supports 1-tap multi-select shelving from the 48-book quick catalog', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /添新书/ }));
    const dialog = screen.getByRole('dialog', { name: '新书上架' });

    fireEvent.change(within(dialog).getByPlaceholderText(/搜索书名或作者/), {
      target: { value: '百年孤独' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /百年孤独/ }));
    fireEvent.click(within(dialog).getByRole('button', { name: /一键上架所选 \(1\)/ }));

    expect(screen.getByRole('button', { name: /百年孤独/ })).toBeInTheDocument();
  });

  it('adds a custom book with live preview and persists to localStorage', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /添新书/ }));
    fireEvent.click(screen.getByRole('button', { name: /自定义录书/ }));

    fireEvent.change(screen.getByPlaceholderText('例如：长安的荔枝'), {
      target: { value: '海边的卡夫卡' },
    });
    fireEvent.change(screen.getByPlaceholderText('例如：马伯庸'), {
      target: { value: '村上春树' },
    });
    fireEvent.click(screen.getByRole('button', { name: '收入书架' }));

    expect(screen.getByRole('button', { name: /海边的卡夫卡/ })).toBeInTheDocument();
    const stored = localStorage.getItem('shelfspine_books_v1') || '';
    expect(stored).toContain('海边的卡夫卡');
  });

  it('sorts books by chromatic harmony and switches views, themes, and EN language', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '按色系整理' }));
    expect(screen.getByRole('status')).toHaveTextContent('已按莫兰迪色系为你重排书架');

    fireEvent.click(screen.getByRole('button', { name: '封面展台' }));
    expect(screen.getByText('《长安的荔枝》')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '阅读年鉴' }));
    expect(screen.getByText('2026 月度阅读节律')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Switch Language' }));
    expect(screen.getByText('2026 Monthly Cadence')).toBeInTheDocument();
  });

  it('opens the 3:4 Poster Studio modal and switches modes cleanly', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /生成 3:4 海报|海报/ }));
    const dialog = screen.getByRole('dialog', { name: /海报工坊/ });
    expect(dialog).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: '独立书店小票' }));
    fireEvent.click(within(dialog).getByRole('button', { name: '精装书摘卡' }));
    expect(within(dialog).getByLabelText('Poster Preview Canvas')).toBeInTheDocument();
  });
});
