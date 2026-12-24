import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { findDictionaryTerms, annotateKnownTerms } from '../../dictionary.js';

export default function Reader() {
  const [reader, setReader] = useState({
    fileName: '',
    text: '',
    result: null,
    error: '',
    loading: false
  });

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/plain', 'text/markdown'],
        copyToCacheDirectory: true
      });
      if (result.canceled) {
        return;
      }
      const asset = result.assets[0];
      const file = new File(asset.uri);
      const text = await file.text();
      setReader({
        fileName: asset.name,
        text,
        result: null,
        error: '',
        loading: false
      });
    } catch {
      setReader((previous) => ({ ...previous, error: 'Не удалось прочитать файл.' }));
    }
  };

  const showDictionary = () => {
    setReader((previous) => ({
      ...previous,
      error: '',
      result: {
        type: 'dictionary',
        annotated: annotateKnownTerms(previous.text),
        terms: findDictionaryTerms(previous.text)
      }
    }));
  };

  const translateWithAI = async () => {
    const apiUrl = process.env.EXPO_PUBLIC_TRANSLATION_API_URL;
    if (!apiUrl) {
      setReader((previous) => ({
        ...previous,
        error: 'AI-перевод не настроен. Укажите EXPO_PUBLIC_TRANSLATION_API_URL.'
      }));
      return;
    }
    setReader((previous) => ({ ...previous, loading: true, error: '', result: null }));
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, '')}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: reader.text })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'AI-перевод недоступен.');
      }
      setReader((previous) => ({
        ...previous,
        loading: false,
        result: { type: 'ai', text: data.translation }
      }));
    } catch (error) {
      setReader((previous) => ({
        ...previous,
        loading: false,
        error: error.message || 'Не удалось выполнить перевод.'
      }));
    }
  };

  const hasText = Boolean(reader.text.trim());
  return (
    <View>
      <Text style={styles.eyebrow}>ЧТЕНИЕ И ПЕРЕВОД</Text>
      <Text style={styles.title}>Загрузите статью</Text>
      <Text style={styles.subtitle}>TXT и MD. Офлайн-словарь не отправляет файл на сервер.</Text>
      <View style={styles.card}>
        <Pressable style={styles.filePicker} onPress={pickFile}>
          <Text style={styles.fileIcon}>📄</Text>
          <Text style={styles.fileTitle}>{reader.fileName || 'Выберите файл'}</Text>
          <Text style={styles.fileHint}>TXT или MD</Text>
        </Pressable>
        {reader.error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Ошибка</Text>
            <Text style={styles.errorText}>{reader.error}</Text>
          </View>
        ) : null}
        {hasText ? (
          <View>
            <View style={styles.preview}>
              <Text style={styles.previewLabel}>ТЕКСТ СТАТЬИ</Text>
              <Text style={styles.previewText}>
                {reader.text.slice(0, 1200)}{reader.text.length > 1200 ? '…' : ''}
              </Text>
            </View>
            <View style={styles.actions}>
              <Pressable style={styles.secondaryButton} disabled={reader.loading} onPress={showDictionary}>
                <Text style={styles.secondaryButtonText}>Найти термины</Text>
              </Pressable>
              <Pressable style={styles.primaryButton} disabled={reader.loading} onPress={translateWithAI}>
                {reader.loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Перевести через AI</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : null}
        {reader.result?.type === 'dictionary' ? (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>Офлайн-словарь</Text>
            <Text style={styles.resultMeta}>Найдено терминов: {reader.result.terms.length}</Text>
            <Text style={styles.translatedText}>{reader.result.annotated}</Text>
            {reader.result.terms.map((item) => (
              <View key={item.term} style={styles.termRow}>
                <Text style={styles.term}>{item.term}</Text>
                <Text style={styles.translation}>— {item.translation}</Text>
              </View>
            ))}
            {reader.result.terms.length === 0 ? (
              <Text style={styles.muted}>Известные термины не найдены. Попробуйте AI-перевод.</Text>
            ) : null}
          </View>
        ) : null}
        {reader.result?.type === 'ai' ? (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>AI-перевод</Text>
            <Text style={styles.translatedText}>{reader.result.text}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    marginTop: 8,
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2
  },
  title: {
    marginTop: 8,
    color: '#172033',
    fontSize: 28,
    fontWeight: '800'
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    color: '#667085',
    fontSize: 15
  },
  card: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  filePicker: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#c7d2fe',
    backgroundColor: '#eef2ff'
  },
  fileIcon: {
    fontSize: 36
  },
  fileTitle: {
    marginTop: 8,
    color: '#172033',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center'
  },
  fileHint: {
    marginTop: 4,
    color: '#667085'
  },
  errorBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#fef3f2'
  },
  errorTitle: {
    color: '#b42318',
    fontWeight: '800'
  },
  errorText: {
    marginTop: 4,
    color: '#172033'
  },
  preview: {
    marginTop: 18,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#f8fafc'
  },
  previewLabel: {
    color: '#4f46e5',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1
  },
  previewText: {
    marginTop: 6,
    color: '#172033'
  },
  actions: {
    gap: 10,
    marginTop: 16
  },
  primaryButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#4f46e5'
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700'
  },
  secondaryButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#eef2ff'
  },
  secondaryButtonText: {
    color: '#4338ca',
    fontWeight: '700'
  },
  result: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: '#e4e7ec'
  },
  resultTitle: {
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1
  },
  resultMeta: {
    marginTop: 6,
    marginBottom: 12,
    color: '#667085'
  },
  translatedText: {
    marginBottom: 14,
    color: '#172033',
    fontSize: 16,
    lineHeight: 24
  },
  termRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6
  },
  term: {
    color: '#172033',
    fontWeight: '800'
  },
  translation: {
    color: '#667085'
  },
  muted: {
    color: '#667085'
  }
});
