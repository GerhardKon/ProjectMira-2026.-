import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

jest.mock('./ui/dialog', () => ({
  Dialog: ({ open, children }) => (open ? <div data-testid="dialog-root">{children}</div> : null),
  DialogContent: ({ children, className, style }) => (
    <div className={className} style={style}>
      {children}
    </div>
  ),
  DialogTitle: ({ children, className }) => <h2 className={className}>{children}</h2>,
  DialogDescription: ({ children, className, asChild }) =>
    asChild ? children : <p className={className}>{children}</p>,
}));

import EventModal from './EventModal';
import EventGraphView from './EventGraphView';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('EventModal and EventGraphView', () => {
  let container;
  let root;

  const sampleEvent = {
    id: 'test-101',
    title: 'Кодекс Хаммурапи',
    year: -1754,
    type: 'politics',
    categories: ['politics', 'rights'],
    locationName: 'Вавилон, Месопотамия',
    region: 'Азия',
    latitude: 32.54,
    longitude: 44.43,
    datePrecision: 'около',
    description: 'Стела с законами царя Хаммурапи — один из памятников древнего права.',
    fullText: 'Свод законов был высечен на базальтовой стеле при царе Хаммурапи в XVIII веке до н. э.',
    participants: ['Хаммурапи'],
    sources: [{ label: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/Code-of-Hammurabi' }],
    relatedEvents: ['test-102'],
    examTags: ['Древний Восток'],
  };

  const relatedEvent = {
    id: 'test-102',
    title: 'Рост города Урука',
    year: -3500,
    type: 'economy',
    categories: ['economy'],
    locationName: 'Урук',
    region: 'Азия',
    description: 'Ранний городской центр Месопотамии.',
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    document.body.innerHTML = '';
  });

  test('renders clean article view without duplicating identical description and fullText', () => {
    const duplicateTextEvent = {
      ...sampleEvent,
      fullText: sampleEvent.description,
    };

    act(() => {
      root.render(
        <EventModal
          event={duplicateTextEvent}
          events={[duplicateTextEvent, relatedEvent]}
          isOpen={true}
          onClose={() => {}}
        />
      );
    });

    const dialogText = document.body.textContent;
    expect(dialogText).toContain('Кодекс Хаммурапи');
    expect(dialogText).toContain('Вавилон, Месопотамия');
    expect(dialogText).toContain('Хаммурапи');
    expect(dialogText).toContain('Encyclopaedia Britannica');

    // Lead appears once, not repeated as body narrative
    const occurrences = dialogText.split(duplicateTextEvent.description).length - 1;
    expect(occurrences).toBe(1);
  });

  test('renders distinct fullText and switches to connections graph tab', () => {
    act(() => {
      root.render(
        <EventModal
          event={sampleEvent}
          events={[sampleEvent, relatedEvent]}
          isOpen={true}
          onClose={() => {}}
        />
      );
    });

    expect(document.body.textContent).toContain(sampleEvent.description);
    expect(document.body.textContent).toContain(sampleEvent.fullText);
    expect(document.body.textContent).toContain('Рост города Урука');

    const graphTabBtn = Array.from(document.body.querySelectorAll('[role="tab"]')).find((btn) =>
      btn.textContent.includes('Связи')
    );
    expect(graphTabBtn).toBeTruthy();

    act(() => {
      graphTabBtn.click();
    });

    expect(document.body.textContent).toContain('Подтверждённых связей:');
    expect(document.body.textContent).toContain('Предпосылки');
    expect(document.body.textContent).toContain('Последствия');
  });

  test('EventGraphView renders explicit and inferred connections cleanly', () => {
    const html = renderToString(
      <EventGraphView
        currentEvent={sampleEvent}
        allEvents={[sampleEvent, relatedEvent]}
        onSelectEvent={() => {}}
      />
    );
    expect(html).toContain('Кодекс Хаммурапи');
    expect(html).toContain('Рост города Урука');
    expect(html).toContain('Текущее событие');
  });
});
